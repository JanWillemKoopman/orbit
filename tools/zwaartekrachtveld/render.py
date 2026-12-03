"""Zwaartekrachtveld: een rond, bijna liggend veld van limegroene bolletjes met een diepe trechter in het midden.

Een zware, onzichtbare bron trekt het midden van het veld diep omlaag. Een tweede, kleinere bron draait op een ovale
baan (geen perfecte cirkel) met de klok mee om het midden en maakt een eigen, ondiepere put in het veld. Beide bronnen
zijn alleen af te lezen aan de kromming van de rijen, de grootte van de bolletjes en de diepte.

    python3 tools/zwaartekrachtveld/render.py opties [--uur 4.5] [--uit map]   # de ronde ontwerpopties
    python3 tools/zwaartekrachtveld/render.py vierkant [--uit map]             # het vierkante veld, drie camerahoeken
    python3 tools/zwaartekrachtveld/render.py video midden [--uit map] [--naar public/video]
                                                    # 12 s op 24 fps: AV1, VP9, H.264 en een WebP-poster

Elke optie is een set instellingen (OPTIES): raster, camerahoek en diepte van de trechter.
"""

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

# Canvas ---------------------------------------------------------------------------------------------------------------
W = H = 800
SS = 3                      # supersampling: zachte randen zonder flikkering
RAND = 80                   # minimaal zoveel px volledig zwart rondom
LUCHT = 8


def norm(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


# Licht en kleur -----------------------------------------------------------------------------------------------------
# Wereld: x rechts, y omhoog, z naar de kijker. Het veld ligt in het x-z-vlak.
LICHT = norm([-0.55, 0.78, 0.30])           # zacht, van linksboven

KLEUR_STOPS = [                              # van zwart via diep olijfgroen naar ORBIT-lime #BCFF2F
    (0.00, (0, 0, 0)),
    (0.12, (10, 14, 2)),
    (0.30, (30, 41, 6)),
    (0.52, (68, 92, 12)),
    (0.76, (128, 174, 26)),
    (0.97, (188, 255, 47)),
    (1.25, (220, 255, 140)),
]


def kleur(i):
    xs = np.array([s[0] for s in KLEUR_STOPS])
    out = np.empty(i.shape + (3,))
    for c in range(3):
        out[..., c] = np.interp(i, xs, [s[1][c] for s in KLEUR_STOPS]) / 255.0
    return out


# Opties -------------------------------------------------------------------------------------------------------------
OPTIES = {
    # A: ringen en spaken, zoals een klassieke zwaartekrachtput; camera op ~26 graden.
    'A': dict(raster='polair', hoogte=27, diepte=1.00, keel=0.20, ringen=28),
    # B: een gewoon raster van rijen en kolommen, rond afgesneden; de rijen zakken zichtbaar de trechter in.
    'B': dict(raster='rechthoekig', hoogte=24, diepte=1.10, keel=0.20, ringen=46),
    # C: alleen ringen, met de bolletjes gelijkmatig verdeeld; lagere camera, diepere en smallere keel.
    'C': dict(raster='ringen', hoogte=17, diepte=1.15, keel=0.16, ringen=30),
}

# Het vierkante veld van 50 x 50 uit het eerste ontwerp, nu liggend en met een diepe trechter. Drie camerahoeken.
# De centrale bron trekt de rijen van bovenaf gezien ook iets naar het midden, zodat de wand van de trechter niet leeg
# trekt; de rand van het vierkant blijft recht.
VIERKANT = {
    'steil': dict(raster='vierkant', hoogte=50, diepte=1.25, keel=0.17, ringen=50, rand_r=math.sqrt(2), samentrek=0.42),
    'midden': dict(raster='vierkant', hoogte=36, diepte=1.25, keel=0.17, ringen=50, rand_r=math.sqrt(2), samentrek=0.42),
    'laag': dict(raster='vierkant', hoogte=24, diepte=1.25, keel=0.17, ringen=50, rand_r=math.sqrt(2), samentrek=0.42),
}

# De tweede bron: kleiner, ondieper, op een ovale baan om het midden (met de klok mee, van bovenaf gezien).
BAAN = dict(a=0.62, b=0.44, kanteling=math.radians(24), golf=0.035)
TWEEDE = dict(diepte=0.40, smal=0.075, breed=0.19, trek=0.30)


def baanpositie(uur):
    """Positie van de tweede bron, als op een wijzerplaat van bovenaf: 12 uur achteraan, 3 uur rechts."""
    hoek = math.pi / 2 - uur * math.pi / 6
    straal = 1 + BAAN['golf'] * math.sin(3 * hoek + 0.7)
    x, y = BAAN['a'] * math.cos(hoek) * straal, BAAN['b'] * math.sin(hoek) * straal
    c, s = math.cos(BAAN['kanteling']), math.sin(BAAN['kanteling'])
    x, y = c * x - s * y, s * x + c * y
    return np.array([x, -y])                      # in het x-z-vlak: 12 uur ligt achteraan (z negatief)


# Het veld -----------------------------------------------------------------------------------------------------------
def trechter(r, opt):
    """Diepte van de centrale bron: vlak aan de rand, dan steeds steiler, rond onderin."""
    a = opt['keel']
    rand = 1 / math.sqrt(1 + (opt.get('rand_r', 1.0) / a) ** 2)
    return -opt['diepte'] * (1 / np.sqrt(1 + (r / a) ** 2) - rand) / (1 - rand)


def put(q, c2):
    d2 = np.linalg.norm(q - c2, axis=-1)
    return 0.6 * np.exp(-d2 ** 2 / (2 * TWEEDE['smal'] ** 2)) + 0.4 * np.exp(-d2 ** 2 / (2 * TWEEDE['breed'] ** 2))


def hoogte(q, opt, c2):
    h = trechter(np.linalg.norm(q, axis=-1), opt) - TWEEDE['diepte'] * put(q, c2)
    if opt['raster'] == 'vierkant':
        # de buitenrand van het vierkant blijft vlak en recht
        rand = np.abs(q).max(-1)
        h = h * (1 - smooth(0.62, 1.0, rand))
    return h


def smooth(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def rustposities(opt):
    """Het raster in rust (x, z in het vlak)."""
    if opt['raster'] == 'vierkant':
        g = np.linspace(-1, 1, opt['ringen'])
        X, Z = np.meshgrid(g, g)
        p = np.stack([X.ravel(), Z.ravel()], -1)
        r2 = (p ** 2).sum(-1, keepdims=True)
        return p * (1 - opt['samentrek'] * np.exp(-r2 / (2 * 0.36 ** 2)))

    if opt['raster'] == 'rechthoekig':
        g = np.linspace(-1, 1, opt['ringen'])
        X, Z = np.meshgrid(g, g)
        X, Z = X.ravel(), Z.ravel()
        binnen = X ** 2 + Z ** 2 <= 1.0 + 1e-9
        return np.stack([X[binnen], Z[binnen]], -1)

    # Ringen op gelijke afstand langs het oppervlak van de trechter, zodat ze ook in de keel uit elkaar blijven.
    r = np.linspace(0.035, 1.0, 4000)
    h = trechter(r, opt)
    s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(h)))])
    ringen = np.interp(np.linspace(s[-1] * 0.012, s[-1], opt['ringen']), s, r)
    punten = []
    for i, rr in enumerate(ringen):
        if opt['raster'] == 'polair':
            n = 112 if rr > 0.56 else 56 if rr > 0.28 else 28 if rr > 0.13 else 14
            versp = 0.0
        else:
            n = max(8, int(round(2 * math.pi * rr / 0.052)))
            versp = (i * 0.37) % 1
        t = (np.arange(n) + versp) / n * 2 * math.pi
        punten.append(np.stack([rr * np.cos(t), rr * np.sin(t)], -1))
    return np.concatenate(punten)


def veld(uur, opt, rust):
    c2 = baanpositie(uur)
    # de tweede bron trekt het veld plaatselijk iets naar zich toe
    d = rust - c2
    f_trek = np.exp(-(d ** 2).sum(-1) / (2 * 0.15 ** 2))
    q = rust - TWEEDE['trek'] * f_trek[:, None] * d
    h = hoogte(q, opt, c2)
    f2 = put(q, c2)
    diepte_c = -trechter(np.linalg.norm(q, axis=-1), opt) / opt['diepte']
    # 3 px aan de rand, ~4 px in de kleine put, 5 px op de steile wand van de trechter
    maat = 3.0 + 2.0 * np.clip(diepte_c * 1.6, 0, 1) ** 1.3 + 1.1 * f2
    e = 1e-3
    hx = (hoogte(q + [e, 0], opt, c2) - hoogte(q - [e, 0], opt, c2)) / (2 * e)
    hz = (hoogte(q + [0, e], opt, c2) - hoogte(q - [0, e], opt, c2)) / (2 * e)
    n = norm(np.stack([-hx, np.ones_like(hx), -hz], -1))
    return np.stack([q[:, 0], h, q[:, 1]], -1), maat, n, f2


# Camera -------------------------------------------------------------------------------------------------------------
def camera(opt):
    hoek = math.radians(opt['hoogte'])
    doel = np.array([0.0, -0.30 * opt['diepte'], 0.0])
    pos = doel + 4.4 * np.array([0.0, math.sin(hoek), math.cos(hoek)])
    f = norm(doel - pos)
    r = norm(np.cross(f, [0.0, 1.0, 0.0]))
    return pos, f, r, np.cross(r, f)


def projecteer(P, opt):
    pos, f, r, up = camera(opt)
    rel = P - pos
    d = rel @ f
    return np.stack([(rel @ r) / d, -(rel @ up) / d], -1), d


def passing(opt, rust):
    """Eén vaste uitsnede voor de hele omloop, gecentreerd, binnen een zwarte rand van 80 px."""
    lo, hi = np.array([np.inf] * 2), np.array([-np.inf] * 2)
    for uur in np.linspace(0, 12, 48, endpoint=False):
        P = veld(uur, opt, rust)[0]
        xy, _ = projecteer(P, opt)
        lo, hi = np.minimum(lo, xy.min(0)), np.maximum(hi, xy.max(0))
    d0 = np.linalg.norm(camera(opt)[0])
    schaal = (W - 2 * (RAND + LUCHT + 4)) / (hi - lo).max()
    return schaal, np.array([W / 2, H / 2]) - (lo + hi) / 2 * schaal, d0


# Tekenen ------------------------------------------------------------------------------------------------------------
def teken(uur, opt, rust, fit):
    schaal, verschuiving, d0 = fit
    P, maat, n, f2 = veld(uur, opt, rust)
    xy, d = projecteer(P, opt)
    xy = xy * schaal + verschuiving
    straal = maat / 2 * (d0 / d)

    pos, f, r, up = camera(opt)
    zicht = norm(pos - P)
    n = np.where(((n * zicht).sum(-1) < 0)[:, None], -n, n)       # de kijker ziet ook de buitenkant van de keel
    vlak = np.clip(n @ LICHT, 0, None) / LICHT[1]
    diep = np.clip(-P[:, 1] / (opt['diepte'] + TWEEDE['diepte']), 0, 1)
    niveau = (0.88 + 0.45 * (vlak - 1)) * (1 - 0.52 * diep ** 1.1) + 0.10 * f2
    niveau = np.clip(niveau, 0.26, 1.03)

    L = norm([LICHT @ r, LICHT @ up, -(LICHT @ f)])
    Hh = norm(L + np.array([0, 0, 1.0]))

    canvas = np.zeros((H * SS, W * SS, 3))
    for i in np.argsort(-d):                       # ver eerst
        cx, cy, rr = xy[i, 0] * SS, xy[i, 1] * SS, straal[i] * SS
        x0, x1 = int(math.floor(cx - rr - 1)), int(math.ceil(cx + rr + 1))
        y0, y1 = int(math.floor(cy - rr - 1)), int(math.ceil(cy + rr + 1))
        gx = np.arange(x0, x1 + 1) + 0.5
        gy = np.arange(y0, y1 + 1) + 0.5
        dx = (gx[None, :] - cx) / rr
        dy = (gy[:, None] - cy) / rr
        r2 = dx * dx + dy * dy
        alfa = np.clip((1 - np.sqrt(r2)) * rr + 0.5, 0, 1)[..., None]
        nz = np.sqrt(np.clip(1 - r2, 0, 1))
        nl = dx * L[0] - dy * L[1] + nz * L[2]
        bol = 0.70 * np.clip(nl, 0, 1) + 0.30 * (0.5 + 0.5 * nl)        # satijnmat, met zichtbare schaduwzijde
        spec = np.clip(dx * Hh[0] - dy * Hh[1] + nz * Hh[2], 0, 1) ** 16
        inten = niveau[i] * (0.30 + 0.82 * bol) + 0.18 * spec * niveau[i]
        vak = canvas[y0:y1 + 1, x0:x1 + 1]
        vak *= 1 - alfa
        vak += kleur(inten) * alfa
    img = Image.fromarray(np.clip(canvas * 255 + 0.5, 0, 255).astype(np.uint8))
    return img.resize((W, H), Image.Resampling.BOX)


def rand_leeg(img):
    a = np.asarray(img).copy()
    a[RAND:H - RAND, RAND:W - RAND] = 0
    return int(a.max()) == 0


# Animatie ----------------------------------------------------------------------------------------------------------
FPS, SECONDEN = 24, 12
N_FRAMES = FPS * SECONDEN
START_UUR = 4.5                     # de lus begint midden in de beweging, op het goedgekeurde stilstaande beeld


def uur_op(t):
    """Eén omloop met de klok mee in 12 s. Iets sneller waar de baan het dichtst bij het midden komt, zoals bij een
    echte baan; de correctie is periodiek, dus positie en snelheid sluiten bij de overgang exact aan."""
    return START_UUR + t - 0.35 * math.sin(2 * math.pi * 2 * t / SECONDEN)


_W = {}


def _init(opt, rust, fit, map_):
    _W.update(opt=opt, rust=rust, fit=fit, map=map_)


def _frame(i):
    img = teken(uur_op(i / FPS), _W['opt'], _W['rust'], _W['fit'])
    img.save(os.path.join(_W['map'], f'{i:04d}.png'))
    return rand_leeg(img)


def video(naam, opt, uit, naar):
    rust = rustposities(opt)
    fit = passing(opt, rust)
    frames = os.path.join(uit, f'frames-{naam}')
    os.makedirs(frames, exist_ok=True)
    os.makedirs(naar, exist_ok=True)
    with Pool(os.cpu_count(), initializer=_init, initargs=(opt, rust, fit, frames)) as pool:
        leeg = pool.map(_frame, range(N_FRAMES), chunksize=6)
    if not all(leeg):
        sys.exit(f'{naam}: bolletjes binnen de zwarte rand van {RAND} px')
    basis = os.path.join(naar, f'zwaartekrachtveld-{naam}')
    invoer = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames, '%04d.png')]
    # Expliciet BT.709 in beperkt bereik: zwart blijft exact #000000 en het lime klopt in elke browser.
    vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p']
    tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an']
    codecs = {
        'av1.mp4': ['-c:v', 'libsvtav1', '-preset', '4', '-crf', '32', '-g', str(N_FRAMES), '-movflags', '+faststart'],
        'vp9.webm': ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', '-g', str(N_FRAMES),
                     '-deadline', 'good', '-cpu-used', '2'],
        'h264.mp4': ['-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-tune', 'animation', '-profile:v', 'high',
                     '-g', str(N_FRAMES), '-movflags', '+faststart'],
    }
    for ext, args in codecs.items():
        subprocess.run(['ffmpeg', *invoer, *vf, *args, *tags, f'{basis}.{ext}'], check=True)
        print(naam, ext, os.path.getsize(f'{basis}.{ext}') // 1024, 'KB')
    # Poster: het eerste beeld, gelijk aan het goedgekeurde stilstaande ontwerp.
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(frames, '0000.png'), '-c:v', 'libwebp',
                    '-quality', '88', '-compression_level', '6', f'{basis}-poster.webp'], check=True)
    print(naam, 'poster', os.path.getsize(f'{basis}-poster.webp') // 1024, 'KB')


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'opties'
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    os.makedirs(uit, exist_ok=True)
    if modus == 'opties':
        uur = float(sys.argv[sys.argv.index('--uur') + 1]) if '--uur' in sys.argv else 4.5
        for naam, opt in OPTIES.items():
            rust = rustposities(opt)
            img = teken(uur, opt, rust, passing(opt, rust))
            print(f'optie {naam}: {len(rust)} bolletjes, rand leeg {rand_leeg(img)}')
            img.save(os.path.join(uit, f'optie-{naam}.png'))
    if modus == 'vierkant':
        uur = float(sys.argv[sys.argv.index('--uur') + 1]) if '--uur' in sys.argv else 4.5
        for naam, opt in VIERKANT.items():
            rust = rustposities(opt)
            img = teken(uur, opt, rust, passing(opt, rust))
            print(f'vierkant {naam}: {len(rust)} bolletjes, rand leeg {rand_leeg(img)}')
            img.save(os.path.join(uit, f'vierkant-{naam}.png'))
    if modus == 'video':
        naar = sys.argv[sys.argv.index('--naar') + 1] if '--naar' in sys.argv else 'public/video'
        namen = [a for a in sys.argv[2:] if a in VIERKANT] or ['midden']
        for naam in namen:
            video(naam, VIERKANT[naam], uit, naar)


if __name__ == '__main__':
    main()

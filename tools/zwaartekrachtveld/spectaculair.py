"""Zwaartekrachtveld, spectaculaire versie.

Hetzelfde vierkante raster van limegroene bolletjes, maar met meer drama:
- een diepe centrale trechter waarin de rijen spiraalsgewijs wegdraaien (alsof de ruimte meegesleurd wordt);
- een zwaarder tweede lichaam met een eigen trechter, op een duidelijk elliptische baan (Kepler: snel vlak langs het
  midden, langzaam aan de buitenkant), met de klok mee in 12 s;
- de centrale trechter schommelt mee rond het gezamenlijke zwaartepunt;
- een tweearmige spiraalgolf (zoals zwaartekrachtgolven van een dubbelsysteem) die door het raster naar buiten loopt;
- een camera die langzaam meedeint, zodat de diepte voelbaar wordt.

Alles is periodiek in 12 s, dus de lus is naadloos.

    python3 tools/zwaartekrachtveld/spectaculair.py still 0,3,6,9 [--uit map]
    python3 tools/zwaartekrachtveld/spectaculair.py video [--uit map] [--naar public/video]
"""

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import LICHT, SS, W, H, RAND, LUCHT, kleur, norm, smooth, rand_leeg  # noqa: E402

FPS, SECONDEN = 24, 12
N_FRAMES = FPS * SECONDEN
N = 60                                   # bolletjes per rij

# Centrale bron
DIEPTE, KEEL = 1.55, 0.14
SAMENTREK = 0.46                         # rijen worden van bovenaf gezien naar het midden getrokken
DRAAIING = 1.25                          # radialen spiraal in de keel (meegesleurde ruimte)
MEESCHOMMEL = 0.075                      # de centrale trechter beweegt rond het gezamenlijke zwaartepunt

# Tweede lichaam: Kepler-ellips met het midden in een brandpunt
BAAN_A, BAAN_E, BAAN_DRAAI = 0.60, 0.38, math.radians(-38)
TWEEDE_DIEPTE, TWEEDE_SMAL, TWEEDE_BREED, TWEEDE_TREK = 0.62, 0.055, 0.15, 0.34
START = 0.62                             # fase bij t = 0: midden in de beweging

# Spiraalgolf
GOLF_AMP, GOLF_K = 0.045, 13.0

# Camera
HOOGTE, HOOGTE_DEINING, ZWENK = 33.0, 5.0, 9.0


def baan(t):
    """Positie (x, z) van het tweede lichaam en zijn hoek, via de Kepler-vergelijking."""
    M = 2 * math.pi * (t / SECONDEN + START)
    E = M
    for _ in range(30):
        E = E - (E - BAAN_E * math.sin(E) - M) / (1 - BAAN_E * math.cos(E))
    b = BAAN_A * math.sqrt(1 - BAAN_E ** 2)
    x, y = BAAN_A * (math.cos(E) - BAAN_E), b * math.sin(E)
    y = -y                                                     # met de klok mee, van bovenaf gezien
    c, s = math.cos(BAAN_DRAAI), math.sin(BAAN_DRAAI)
    x, y = c * x - s * y, s * x + c * y
    return np.array([x, -y]), math.atan2(-y, x)               # z = -y: 12 uur ligt achteraan


def trechter(r):
    rand = 1 / math.sqrt(1 + (math.sqrt(2) / KEEL) ** 2)
    return -DIEPTE * (1 / np.sqrt(1 + (r / KEEL) ** 2) - rand) / (1 - rand)


def put(q, c2):
    d = np.linalg.norm(q - c2, axis=-1)
    return 0.55 * np.exp(-d ** 2 / (2 * TWEEDE_SMAL ** 2)) + 0.45 * np.exp(-d ** 2 / (2 * TWEEDE_BREED ** 2))


def rust():
    g = np.linspace(-1, 1, N)
    X, Z = np.meshgrid(g, g)
    return np.stack([X.ravel(), Z.ravel()], -1)


def veld(t, p0):
    c2, hoek2 = baan(t)
    c1 = -MEESCHOMMEL * c2 / np.linalg.norm(c2) * min(1.0, 0.35 / np.linalg.norm(c2))

    # 1. samentrekken en spiraal rond de centrale bron
    rel = p0 - c1
    r = np.linalg.norm(rel, axis=-1, keepdims=True)
    trek = 1 - SAMENTREK * np.exp(-r ** 2 / (2 * 0.38 ** 2))
    draai = DRAAIING * np.exp(-r[:, 0] ** 2 / (2 * 0.30 ** 2))
    c, s = np.cos(draai), np.sin(draai)
    rel = rel * trek
    rel = np.stack([c * rel[:, 0] - s * rel[:, 1], s * rel[:, 0] + c * rel[:, 1]], -1)
    q = c1 + rel
    # 2. het tweede lichaam trekt zijn omgeving naar zich toe
    d = q - c2
    q = q - TWEEDE_TREK * np.exp(-(d ** 2).sum(-1) / (2 * 0.17 ** 2))[:, None] * d

    rand = np.abs(p0).max(-1)
    venster = 1 - smooth(0.80, 1.0, rand)                     # de buitenrand blijft vlak en recht

    def hoogte(qq):
        rr = np.linalg.norm(qq - c1, axis=-1)
        h = trechter(rr) - TWEEDE_DIEPTE * put(qq, c2)
        hk = np.arctan2(qq[:, 1] - c1[1], qq[:, 0] - c1[0])
        omh = smooth(0.18, 0.40, rr) * (1 - smooth(0.85, 1.25, rr))
        h = h + GOLF_AMP * omh * np.cos(GOLF_K * rr - 2 * (hk - hoek2))
        return h * venster

    h = hoogte(q)
    e = 1e-3
    hx = (hoogte(q + [e, 0]) - hoogte(q - [e, 0])) / (2 * e)
    hz = (hoogte(q + [0, e]) - hoogte(q - [0, e])) / (2 * e)
    n = norm(np.stack([-hx, np.ones_like(hx), -hz], -1))

    rr = np.linalg.norm(q - c1, axis=-1)
    diepte_c = np.clip(-trechter(rr) / DIEPTE, 0, 1)
    f2 = put(q, c2)
    maat = 2.8 + 2.9 * np.clip(diepte_c * 1.5, 0, 1) ** 1.4 + 1.6 * f2
    return np.stack([q[:, 0], h, q[:, 1]], -1), maat, n, f2


def camera(t):
    fase = 2 * math.pi * t / SECONDEN
    hoek = math.radians(HOOGTE + HOOGTE_DEINING * math.sin(fase + 0.6))
    zwenk = math.radians(ZWENK * math.sin(fase))
    doel = np.array([0.0, -0.36 * DIEPTE, 0.0])
    pos = doel + 4.6 * np.array([math.sin(zwenk) * math.cos(hoek), math.sin(hoek), math.cos(zwenk) * math.cos(hoek)])
    f = norm(doel - pos)
    r = norm(np.cross(f, [0.0, 1.0, 0.0]))
    return pos, f, r, np.cross(r, f)


def projecteer(P, cam):
    pos, f, r, up = cam
    rel = P - pos
    d = rel @ f
    return np.stack([(rel @ r) / d, -(rel @ up) / d], -1), d


def passing(p0):
    lo, hi = np.array([np.inf] * 2), np.array([-np.inf] * 2)
    for t in np.linspace(0, SECONDEN, 96, endpoint=False):
        P = veld(t, p0)[0]
        xy, _ = projecteer(P, camera(t))
        lo, hi = np.minimum(lo, xy.min(0)), np.maximum(hi, xy.max(0))
    schaal = (W - 2 * (RAND + LUCHT + 5)) / (hi - lo).max()
    return schaal, np.array([W / 2, H / 2]) - (lo + hi) / 2 * schaal


def punten(t, p0, fit):
    """Per bolletje: schermpositie, straal (px), helderheid en diepte. Los van het tekenen, zodat de overgang naar
    het zwarte gat (overgang.py) dezelfde bolletjes kan gebruiken."""
    schaal, verschuiving = fit
    P, maat, n, f2 = veld(t, p0)
    cam = camera(t)
    xy, d = projecteer(P, cam)
    xy = xy * schaal + verschuiving
    straal = maat / 2 * (4.6 / d)

    pos, f, r, up = cam
    zicht = norm(pos - P)
    n = np.where(((n * zicht).sum(-1) < 0)[:, None], -n, n)
    vlak = np.clip(n @ LICHT, 0, None) / LICHT[1]
    diep = np.clip(-P[:, 1] / DIEPTE, 0, 1)
    # meer contrast: het vlakke veld rustig olijfgroen, de wanden en het tweede lichaam fel lime, de keel verdwijnt
    # geleidelijk in het donker
    niveau = (0.70 + 0.62 * (vlak - 1)) * (1 - 0.62 * diep ** 1.3) + 0.22 * f2 + 0.20 * np.clip(diep * 3, 0, 1) * (1 - diep)
    niveau = np.clip(niveau, 0.20, 1.08)
    return xy, straal, niveau, d


def licht_camera(t=0.0):
    pos, f, r, up = camera(t)
    return norm([LICHT @ r, LICHT @ up, -(LICHT @ f)])


def teken(t, p0, fit):
    xy, straal, niveau, d = punten(t, p0, fit)
    return teken_punten(xy, straal, niveau, d, licht_camera(t))


def teken_punten(xy, straal, niveau, d, L):
    """Tekent bolletjes (ver eerst) als satijnmatte bolletjes met licht van linksboven."""
    Hh = norm(L + np.array([0, 0, 1.0]))
    canvas = np.zeros((H * SS, W * SS, 3))
    for i in np.argsort(-d):
        if straal[i] < 0.15:
            continue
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
        bol = 0.70 * np.clip(nl, 0, 1) + 0.30 * (0.5 + 0.5 * nl)
        spec = np.clip(dx * Hh[0] - dy * Hh[1] + nz * Hh[2], 0, 1) ** 16
        inten = niveau[i] * (0.30 + 0.82 * bol) + 0.22 * spec * niveau[i]
        vak = canvas[y0:y1 + 1, x0:x1 + 1]
        vak *= 1 - alfa
        vak += kleur(inten) * alfa
    img = Image.fromarray(np.clip(canvas * 255 + 0.5, 0, 255).astype(np.uint8))
    return img.resize((W, H), Image.Resampling.BOX)


_W = {}


def _init(p0, fit, map_):
    _W.update(p0=p0, fit=fit, map=map_)


def _frame(i):
    img = teken(i / FPS, _W['p0'], _W['fit'])
    img.save(os.path.join(_W['map'], f'{i:04d}.png'))
    return rand_leeg(img)


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'still'
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    naar = sys.argv[sys.argv.index('--naar') + 1] if '--naar' in sys.argv else 'public/video'
    os.makedirs(uit, exist_ok=True)
    p0 = rust()
    fit = passing(p0)
    if modus == 'still':
        ts = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '0,3,6,9').split(',')]
        for t in ts:
            img = teken(t, p0, fit)
            print('t', t, 'rand leeg', rand_leeg(img))
            img.save(os.path.join(uit, f'spec-{t:g}.png'))
        return

    frames = os.path.join(uit, 'frames-spectaculair')
    os.makedirs(frames, exist_ok=True)
    os.makedirs(naar, exist_ok=True)
    with Pool(os.cpu_count(), initializer=_init, initargs=(p0, fit, frames)) as pool:
        leeg = pool.map(_frame, range(N_FRAMES), chunksize=6)
    if not all(leeg):
        sys.exit(f'bolletjes binnen de zwarte rand van {RAND} px')
    basis = os.path.join(naar, 'zwaartekrachtveld')
    invoer = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames, '%04d.png')]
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
        print(ext, os.path.getsize(f'{basis}.{ext}') // 1024, 'KB')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(frames, '0000.png'), '-c:v', 'libwebp',
                    '-quality', '88', '-compression_level', '6', f'{basis}-poster.webp'], check=True)
    print('poster', os.path.getsize(f'{basis}-poster.webp') // 1024, 'KB')


if __name__ == '__main__':
    main()

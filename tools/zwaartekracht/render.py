"""Zwaartekracht: een abstract bewegend kunstwerk van limegroene bolletjes.

Een dun, soepel vel hangt diagonaal in de ruimte en is alleen zichtbaar door de bolletjes erop. Rechts van het
midden krult het vel naar achteren en daarna terug naar de kijker: een smalle voorste lip met daaronder een zwarte
inham die naar rechts openblijft. Een ondiepe welving loopt in twaalf seconden van links naar rechts door het vel.

Het script is een pure functie van de tijd t (0 tot 12 s). Elk frame wordt op drie keer de resolutie getekend en
verkleind, zodat de randen van de bolletjes zacht zijn en niet flikkeren.

    python3 tools/zwaartekracht/render.py still 0,3,6,9      # losse frames om te beoordelen (in --uit)
    python3 tools/zwaartekracht/render.py video               # alle frames, video's en poster naar public/video

Zie README.md in deze map.
"""

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

# Canvas ---------------------------------------------------------------------------------------------------------------
W, H = 800, 600
SS = 3                                  # supersampling
FPS, SECONDEN = 24, 12
N_FRAMES = FPS * SECONDEN
VEILIG = (120, 90, 680, 510)            # x0, y0, x1, y1: alles moet hierbinnen blijven
MARGE = 4                               # extra lucht binnen het veilige gebied

# Licht en kleur -----------------------------------------------------------------------------------------------------
LICHT = np.array([-0.62, 0.66, 0.42])   # schuin linksboven en iets vóór het object (wereldruimte)
LICHT = LICHT / np.linalg.norm(LICHT)

# Van zwart via diep olijfgroen naar ORBIT-lime #BCFF2F. Boven 1 alleen de kleine lichtplek op de voorste bolletjes.
KLEUR_STOPS = [
    (0.00, (0, 0, 0)),
    (0.10, (8, 11, 2)),
    (0.26, (26, 35, 5)),
    (0.48, (62, 84, 11)),
    (0.72, (122, 166, 24)),
    (0.94, (188, 255, 47)),
    (1.25, (222, 255, 150)),
]


def kleur(i):
    """Intensiteit (array) naar sRGB 0..1."""
    xs = np.array([s[0] for s in KLEUR_STOPS])
    out = np.empty(i.shape + (3,))
    for c in range(3):
        out[..., c] = np.interp(i, xs, [s[1][c] for s in KLEUR_STOPS]) / 255.0
    return out


# Hulpfuncties --------------------------------------------------------------------------------------------------------
def smooth(a, b, x):
    x = np.clip((x - a) / (b - a), 0.0, 1.0)
    return x * x * (3 - 2 * x)


def norm(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def puls(fase):
    """Periodieke, gladde welving met de top op fase 0 (periode 1)."""
    c = (1 + np.cos(2 * np.pi * fase)) / 2
    return c ** 2


def puls_schuif(fase):
    """Verschuiving die de rijen rond de top van de welving iets naar elkaar toe trekt."""
    c = (1 + np.cos(2 * np.pi * fase)) / 2
    return -np.sin(2 * np.pi * fase) * c


# Vorm ---------------------------------------------------------------------------------------------------------------
N_RIJEN = 30
DOT_AFSTAND = 0.068                     # tussen de bolletjes binnen een rij (wereldmaat)
M_PROFIEL = 160                         # punten per dwarsprofiel


def rij_posities():
    """De rijen liggen links verder uit elkaar dan rechts."""
    x = np.linspace(0, 1, N_RIJEN)
    return 1 - (1 - x) ** 1.32


def breedte(u):
    return 0.42 + 0.95 * (1 - smooth(0.5, 1.0, u)) + 0.35 * (1 - u) ** 1.5


def welving_fase(u, t):
    xi = u ** 1.36                      # de top bereikt de vouw (u ~ 0,6) halverwege de lus
    return xi - t / SECONDEN


def frame_basis(u):
    """Voorrand van het vel en de richtingen langs, over en loodrecht op het vel."""
    def voor(uu):
        x = -1.32 + 2.62 * uu
        y = -0.85 + 1.45 * uu + 0.10 * np.sin(np.pi * uu)
        z = 0.30 * np.sin(np.pi * uu * 0.85) - 0.95 * smooth(0.55, 1.0, uu) ** 1.4
        return np.stack([x, y, z], -1)

    p = voor(u)
    e = 1e-3
    T = norm(voor(u + e) - voor(u - e))
    # "Naar achteren" over het vel: vooral de diepte in, iets omhoog. Naar rechts draait het vel een fractie.
    draai = 0.35 * smooth(0.45, 1.0, u)
    D0 = np.stack([-0.22 + 0 * u, 0.42 + 0 * u, -0.88 + 0 * u], -1)
    D0 = D0 + draai[:, None] * np.array([0.30, 0.10, 0.10])
    D = norm(D0 - (D0 * T).sum(-1, keepdims=True) * T)
    Nn = norm(np.cross(T, D))
    if Nn[0, 1] < 0:
        Nn = -Nn
    return p, T, D, Nn


def geometrie(t):
    """Alle bolletjes op tijdstip t: positie (wereld), rij, positie in de rij en verduistering."""
    us = rij_posities()
    p0, T, D, Nn = frame_basis(us)
    fase = welving_fase(us, t)
    golf = puls(fase)
    schuif = puls_schuif(fase)
    omhulsel = np.sin(np.pi * us) ** 0.8          # de uiteinden blijven vrijwel stil

    # Vouw: waar de krul begint (als deel van de breedte) en hoe ver hij omdraait.
    vouw = smooth(0.42, 0.64, us) * (1 - 0.5 * smooth(0.82, 1.0, us))
    onregel = 1 + 0.07 * np.sin(11.0 * us + 1.3) + 0.04 * np.sin(23.0 * us + 0.4)
    theta_max = 3.7 * vouw * onregel
    # De lip kantelt naar het licht als de welving de vouw bereikt.
    theta_max = theta_max - 0.24 * golf * vouw
    begin = 0.36 + 0.05 * np.sin(7.0 * us + 0.8)

    posities, info = [], []
    for k, u in enumerate(us):
        w = breedte(u)
        s = np.linspace(0, w, M_PROFIEL)
        x = s / w
        xc = np.clip((x - begin[k]) / (1 - begin[k]), 0, 1)
        # krommingsverloop: de kromming ligt vooral in het midden van de krul, de lip loopt er licht onregelmatig uit
        h = xc ** 1.6 + 0.035 * np.sin(np.pi * 3 * xc + 6 * u) * xc
        licht_gebogen = -0.38 * (x - 0.5) * (1 - vouw[k])
        theta = theta_max[k] * h + licht_gebogen
        da, db = np.cos(theta), np.sin(theta)
        ds = s[1] - s[0]
        a = np.concatenate([[0], np.cumsum((da[1:] + da[:-1]) / 2 * ds)])
        b = np.concatenate([[0], np.cumsum((db[1:] + db[:-1]) / 2 * ds)])

        # bolletjes op gelijke afstand langs de rij, gecentreerd
        n = max(2, int(round(w / DOT_AFSTAND)) + 1)
        marge = (w - (n - 1) * DOT_AFSTAND) / 2
        sd = marge + np.arange(n) * DOT_AFSTAND
        ad = np.interp(sd, s, a)
        bd = np.interp(sd, s, b)
        thd = np.interp(sd, s, theta)
        xd = sd / w
        # lokale normaal in het dwarsvlak
        na, nb = -np.sin(thd), np.cos(thd)

        # welving: de rij komt iets naar voren; aan de randen van de rij iets minder
        rand = 0.55 + 0.45 * np.sin(np.pi * xd)
        amp = 0.075 * omhulsel[k] * golf[k] * rand
        ad = ad + amp * na
        bd = bd + amp * nb

        # in de bocht schuiven de rijen rond de top van de welving iets naar elkaar toe
        bocht = smooth(0.10, 0.45, np.clip((xd - begin[k]) / (1 - begin[k]), 0, 1)) * vouw[k]
        langs = 0.045 * schuif[k] * bocht

        pos = (p0[k][None] + ad[:, None] * D[k][None] + bd[:, None] * Nn[k][None] + langs[:, None] * T[k][None])
        verd, schaduw = verduistering(a, b, ad, bd, sd, s, D[k], Nn[k])
        posities.append(pos)
        info.append(np.stack([np.full(n, k), xd, verd, schaduw], -1))
    return np.concatenate(posities), np.concatenate(info)


def verduistering(a, b, ad, bd, sd, s, D, Nn):
    """2D-occlusie in het dwarsprofiel: hoeveel van de omgeving en van het licht door het vel zelf wordt afgeschermd."""
    K = 28
    hoeken = np.linspace(0, 2 * np.pi, K, endpoint=False)
    richt = np.stack([np.cos(hoeken), np.sin(hoeken)], -1)                # (K,2)
    # lichtrichting in het dwarsvlak
    l2 = np.array([LICHT @ D, LICHT @ Nn])
    l2n = np.linalg.norm(l2)
    l2 = l2 / max(l2n, 1e-6)
    alle = np.concatenate([richt, l2[None]], 0)                           # (K+1,2)

    p = np.stack([ad, bd], -1)                                            # (n,2)
    q0 = np.stack([a[:-1], b[:-1]], -1)                                   # (m,2)
    q1 = np.stack([a[1:], b[1:]], -1)
    sm = (s[:-1] + s[1:]) / 2
    e = q1 - q0                                                           # (m,2)
    # ray p + r*d snijdt segment q0 + v*e
    d = alle[None, :, None, :]                                            # (1,K,1,2)
    pp = p[:, None, None, :]                                              # (n,1,1,2)
    qq = q0[None, None]
    ee = e[None, None]
    def kruis(u_, v_):
        return u_[..., 0] * v_[..., 1] - u_[..., 1] * v_[..., 0]
    noem = kruis(d, ee)
    diff = qq - pp
    with np.errstate(divide='ignore', invalid='ignore'):
        r = kruis(diff, ee) / noem
        v = kruis(diff, d) / noem
    ver = np.abs(sm[None, None, :] - sd[:, None, None]) > 0.16           # het eigen stukje vel telt niet
    raak = (r > 0.02) & (v >= 0) & (v <= 1) & ver & np.isfinite(r)
    r = np.where(raak, r, np.inf).min(-1)                                 # (n,K+1)
    gewicht = np.clip(1 - r / 0.95, 0, 1)
    ao = gewicht[:, :K].mean(-1)
    schaduw = np.clip(1 - r[:, K] / 1.4, 0, 1) * min(1.0, l2n * 1.3)
    return ao, schaduw


# Camera -------------------------------------------------------------------------------------------------------------
CAMERA = np.array([1.05, 2.55, 5.4])
DOEL = np.array([0.12, 0.05, -0.35])


def camera_basis():
    f = norm(DOEL - CAMERA)
    r = norm(np.cross(f, np.array([0.0, 1.0, 0.0])))
    up = np.cross(r, f)
    return f, r, up


def projecteer(pos):
    f, r, up = camera_basis()
    rel = pos - CAMERA
    diep = rel @ f
    return np.stack([(rel @ r) / diep, -(rel @ up) / diep], -1), diep


STRAAL_VOOR = 2.25      # px-straal van de voorste bolletjes (diameter ~4,5 px)


def passing():
    """Schaal en verschuiving zodat de hele lus binnen het veilige gebied past en de breedte benut."""
    lo = np.array([np.inf, np.inf])
    hi = -lo
    dieptes = []
    for t in np.linspace(0, SECONDEN, 48, endpoint=False):
        pos, _ = geometrie(t)
        xy, diep = projecteer(pos)
        lo = np.minimum(lo, xy.min(0))
        hi = np.maximum(hi, xy.max(0))
        dieptes.append(diep)
    dieptes = np.concatenate(dieptes)
    x0, y0, x1, y1 = VEILIG
    rand = STRAAL_VOOR + 1 + MARGE
    beschikbaar = np.array([x1 - x0 - 2 * rand, y1 - y0 - 2 * rand])
    schaal = (beschikbaar / (hi - lo)).min()
    midden = (lo + hi) / 2
    return schaal, np.array([(x0 + x1) / 2, (y0 + y1) / 2]) - midden * schaal, np.percentile(dieptes, 3), dieptes.min(), dieptes.max()


# Tekenen ------------------------------------------------------------------------------------------------------------
def licht_camera():
    f, r, up = camera_basis()
    l = np.array([LICHT @ r, LICHT @ up, -(LICHT @ f)])   # x rechts, y omhoog, z naar de kijker
    return l / np.linalg.norm(l)


def teken(t, fit):
    schaal, verschuiving, d_ref, d_min, d_max = fit
    pos, info = geometrie(t)
    xy, diep = projecteer(pos)
    xy = xy * schaal + verschuiving
    straal = STRAAL_VOOR * d_ref / diep
    straal = np.minimum(straal, STRAAL_VOOR * 1.08)

    ao, schaduw = info[:, 2], info[:, 3]
    zicht = (1 - 0.92 * schaduw) * (1 - 0.85 * ao)
    nabij = np.clip((diep - d_min) / (d_max - d_min), 0, 1)
    nevel = 1 - 0.42 * nabij ** 1.2                     # verder weg is iets donkerder
    ambient = 0.20 * (1 - ao) ** 1.6

    L = licht_camera()
    Hh = norm(L + np.array([0, 0, 1.0]))

    canvas = np.zeros((H * SS, W * SS, 3))
    volgorde = np.argsort(-diep)                        # ver eerst
    for i in volgorde:
        cx, cy, rr = xy[i, 0] * SS, xy[i, 1] * SS, straal[i] * SS
        x0, x1 = int(math.floor(cx - rr - 1)), int(math.ceil(cx + rr + 1))
        y0, y1 = int(math.floor(cy - rr - 1)), int(math.ceil(cy + rr + 1))
        x0c, y0c = max(x0, 0), max(y0, 0)
        x1c, y1c = min(x1, W * SS - 1), min(y1, H * SS - 1)
        if x1c < x0c or y1c < y0c:
            continue
        gx = np.arange(x0c, x1c + 1) + 0.5
        gy = np.arange(y0c, y1c + 1) + 0.5
        dx = (gx[None, :] - cx) / rr
        dy = (gy[:, None] - cy) / rr
        r2 = dx * dx + dy * dy
        alfa = np.clip((1 - np.sqrt(r2)) * rr + 0.5, 0, 1)
        if not alfa.any():
            continue
        nz = np.sqrt(np.clip(1 - r2, 0, 1))
        nx, ny = dx, -dy
        lam = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
        omhul = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2])        # zachte, satijnmatte overgang
        spec = np.clip(nx * Hh[0] + ny * Hh[1] + nz * Hh[2], 0, 1) ** 14
        z = zicht[i] * nevel[i]
        inten = z * (0.78 * lam + 0.22 * omhul) + ambient[i] * nevel[i] * (0.6 + 0.4 * nz) + 0.26 * spec * z * (rr / (STRAAL_VOOR * SS))
        col = kleur(inten)
        a = alfa[..., None]
        vak = canvas[y0c:y1c + 1, x0c:x1c + 1]
        vak *= (1 - a)
        vak += col * a
    img = Image.fromarray(np.clip(canvas * 255 + 0.5, 0, 255).astype(np.uint8))
    return img.resize((W, H), Image.Resampling.BOX)


def controle(img):
    a = np.asarray(img)
    x0, y0, x1, y1 = VEILIG
    buiten = a.copy()
    buiten[y0:y1, x0:x1] = 0
    return int(buiten.max())


# Uitvoer ------------------------------------------------------------------------------------------------------------
_FIT = None


def _werker(args):
    i, map_ = args
    img = teken(i / FPS, _FIT)
    rest = controle(img)
    img.save(os.path.join(map_, f'{i:04d}.png'))
    return rest


def _init(fit):
    global _FIT
    _FIT = fit


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'still'
    uit = 'tools/zwaartekracht/uit'
    if '--uit' in sys.argv:
        uit = sys.argv[sys.argv.index('--uit') + 1]
    os.makedirs(uit, exist_ok=True)
    fit = passing()
    print('schaal', round(fit[0], 1), 'bolletjes', len(geometrie(0)[0]))

    if modus == 'still':
        ts = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '0,3,6,9').split(',')]
        for t in ts:
            img = teken(t, fit)
            print('t', t, 'buiten veilig gebied max', controle(img))
            img.save(os.path.join(uit, f'still-{t:g}.png'))
        return

    frames = os.path.join(uit, 'frames')
    os.makedirs(frames, exist_ok=True)
    with Pool(os.cpu_count(), initializer=_init, initargs=(fit,)) as pool:
        resten = pool.map(_werker, [(i, frames) for i in range(N_FRAMES)], chunksize=4)
    print('max buiten veilig gebied over alle frames:', max(resten))
    if max(resten) > 0:
        sys.exit('bolletjes buiten het veilige gebied')

    naar = 'public/video'
    naam = 'zwaartekracht'
    invoer = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames, '%04d.png')]
    # Expliciet BT.709 in beperkt bereik: zwart blijft exact #000000 en het lime klopt in elke browser.
    kleurtags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
    vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p']
    codecs = {
        'av1.mp4': ['-c:v', 'libsvtav1', '-preset', '3', '-crf', '30', '-g', str(N_FRAMES),
                    '-svtav1-params', 'tune=0:enable-overlays=1:scd=0', '-movflags', '+faststart'],
        'vp9.webm': ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-g', str(N_FRAMES),
                     '-deadline', 'good', '-cpu-used', '1', '-aq-mode', '0'],
        'h264.mp4': ['-c:v', 'libx264', '-preset', 'veryslow', '-crf', '20', '-tune', 'animation', '-g', str(N_FRAMES),
                     '-profile:v', 'high', '-movflags', '+faststart'],
    }
    for ext, args in codecs.items():
        subprocess.run(['ffmpeg', *invoer, *vf, *args, *kleurtags, '-an', os.path.join(naar, f'{naam}.{ext}')], check=True)
        print(ext, os.path.getsize(os.path.join(naar, f'{naam}.{ext}')) // 1024, 'KB')

    # Poster: het moment waarop de voorste lip naar het licht kantelt (de welving staat dan in de vouw).
    poster = int(round(POSTER_T * FPS))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(frames, f'{poster:04d}.png'),
                    '-c:v', 'libwebp', '-quality', '86', '-compression_level', '6', '-preset', 'picture',
                    os.path.join(naar, f'{naam}-poster.webp')], check=True)
    print('poster', os.path.getsize(os.path.join(naar, f'{naam}-poster.webp')) // 1024, 'KB')


POSTER_T = 6.0

if __name__ == '__main__':
    main()

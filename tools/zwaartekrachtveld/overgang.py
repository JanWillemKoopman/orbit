"""Zwaartekrachtveld → zwart gat → zwaartekrachtveld: één naadloze reeks van 36 s.

    0–12 s   het spectaculaire zwaartekrachtveld (spectaculair.py)
   12–18 s   de bolletjes worden de trechter in getrokken en vormen een accretieschijf
   18–30 s   een zwart gat met een bijna van opzij geziene accretieschijf: de achterkant van de schijf wordt door de
             zwaartekracht als boog over (en onder) het gat gebogen, met een dunne fotonring langs de schaduw
   30–36 s   de schijf valt weer uiteen tot het veld; daarna begint de reeks opnieuw

Het zijn steeds dezelfde bolletjes: elk bolletje van het veld krijgt een vaste plek in een ring van de schijf (binnen
naar binnen, met dezelfde hoek), en de gebogen beelden van de achterkant ontstaan uit datzelfde bolletje.

    python3 tools/zwaartekrachtveld/overgang.py still 6,15,24,33 [--uit map]
    python3 tools/zwaartekrachtveld/overgang.py video [--uit map] [--naar public/video]
"""

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spectaculair as V  # noqa: E402
from render import W, H, RAND, LUCHT, smooth, rand_leeg  # noqa: E402

FPS = 24
TOTAAL = 36.0
N_FRAMES = int(FPS * TOTAAL)
OVERGANG_IN = (12.0, 18.0)
OVERGANG_UIT = (30.0, 36.0)

# Zwart gat (eenheid: straal van de schaduw)
R_BINNEN, R_BUITEN = 2.4, 6.9
N_RINGEN = 46
HELLING = math.radians(7.5)              # camera net boven het vlak van de schijf
EINSTEIN = 0.78                          # sterkte van de lens: hoogte van de boog over het gat
OMEGA = 0.95                             # rad/s op de binnenrand, naar buiten trager (Kepler)
MIDDEN = np.array([W / 2, H / 2 + 8])


def mengfactor(T):
    if T < OVERGANG_IN[0]:
        return 0.0
    if T < OVERGANG_IN[1]:
        return float(smooth(*OVERGANG_IN, T))
    if T < OVERGANG_UIT[0]:
        return 1.0
    return float(1 - smooth(*OVERGANG_UIT, T))


# Toewijzing veld → schijf ------------------------------------------------------------------------------------------
def schijf_toewijzing(p0):
    """Ring en hoek in de schijf per bolletje: binnenste bolletjes van het veld naar de binnenste ringen."""
    n = len(p0)
    r0 = np.linalg.norm(p0, axis=-1)
    hoek0 = np.arctan2(p0[:, 1], p0[:, 0])
    u = np.linspace(0, 1, N_RINGEN)
    radii = R_BINNEN + (R_BUITEN - R_BINNEN) * u ** 1.35         # dichter bij de binnenrand
    gewicht = radii ** 0.75 / (radii ** 0.75).sum()
    aantallen = np.floor(gewicht * n).astype(int)
    aantallen[-1] += n - aantallen.sum()
    volgorde = np.argsort(r0, kind='stable')
    ring_r = np.empty(n)
    ring_a = np.empty(n)
    start = 0
    for j, m in enumerate(aantallen):
        idx = volgorde[start:start + m]
        start += m
        idx = idx[np.argsort(hoek0[idx])]
        versp = (j * 0.618) % 1
        ring_r[idx] = radii[j]
        ring_a[idx] = (np.arange(m) + versp) / m * 2 * math.pi - math.pi
    return ring_r, ring_a, r0 / r0.max()


# Het zwarte gat ----------------------------------------------------------------------------------------------------
SCHAAL_GAT = (W - 2 * (RAND + LUCHT + 4)) / (2 * R_BUITEN)


def zwart_gat(T, ring_r, ring_a):
    """Drie beelden per bolletje: het directe beeld, het tweede (onder het gat) en een fotonring-beeld.
    Geeft (n, 3)-arrays voor schermpositie x, y, straal, helderheid en diepte."""
    t = T - OVERGANG_IN[0]
    a = ring_a - OMEGA * (R_BINNEN / ring_r) ** 1.5 * t          # met de klok mee, van bovenaf gezien
    X, Z = ring_r * np.cos(a), ring_r * np.sin(a)                  # Z > 0: naar de kijker toe
    # camera net boven de schijf: diepte achter het gat en verticale positie in beeld
    achter = -Z * math.cos(HELLING)
    b = np.stack([X, -Z * math.sin(HELLING)], -1)                  # y omhoog: de achterkant (Z < 0) ligt hoger

    lens = EINSTEIN * np.clip(achter, 0, None) * smooth(0.0, 1.2, achter)
    bl = np.linalg.norm(b, axis=-1) + 1e-6
    wortel = np.sqrt(bl ** 2 + 4 * lens)
    eerste = b * ((bl + wortel) / 2 / bl)[:, None]
    tweede = -b * ((wortel - bl) / 2 / bl)[:, None]
    # fotonring: een dunne, volle cirkel vlak langs de schaduw
    foton = np.stack([np.cos(a), np.sin(a)], -1) * (1.05 + 0.06 * (ring_r - R_BINNEN) / (R_BUITEN - R_BINNEN))[:, None]

    # helderheid: binnenrand fel, naar buiten zachter; de naar ons toe draaiende kant iets feller (Doppler)
    v_kijker = np.cos(a)                                            # snelheid richting kijker, met de klok mee
    gloed = (R_BINNEN / ring_r) ** 0.85 * (1 + 0.38 * v_kijker * (R_BINNEN / ring_r) ** 0.5)
    basis = np.clip(0.30 + 0.78 * gloed, 0.25, 1.06)

    # lensvergroting: beelden vlak boven het gat worden groter en voller, zodat de boog dicht oogt
    uu = bl / np.sqrt(np.clip(lens, 1e-6, None))
    vergroting = np.where(lens > 1e-4, (uu ** 2 + 2) / (uu * np.sqrt(uu ** 2 + 4)), 1.0)
    groei = np.clip(vergroting ** 0.30, 1.0, 1.55)

    zicht1 = np.ones_like(bl)
    l1 = np.linalg.norm(eerste, axis=-1)
    zicht1 *= ~((achter > 0) & (l1 < 1.0))                          # achter de schaduw
    l2 = np.linalg.norm(tweede, axis=-1)
    w2 = np.clip((l2 - 1.0) / 0.30, 0, 1) * smooth(0.2, 1.2, achter)
    w3 = np.ones_like(achter)

    pos = np.stack([eerste, tweede, foton], 1)                       # (n,3,2)
    xy = MIDDEN + pos * np.array([1, -1]) * SCHAAL_GAT
    maat = np.stack([
        (3.5 - 0.9 * (ring_r - R_BINNEN) / (R_BUITEN - R_BINNEN)) * zicht1 * groei,
        3.0 * w2,
        1.7 * w3 * (ring_r < R_BINNEN + 0.9),
    ], 1)
    niveau = np.stack([basis * (1 + 0.10 * (achter > 0)), basis * 0.92, np.full_like(basis, 0.85)], 1)
    diepte = np.stack([achter, achter + 0.5, np.full_like(achter, 30.0)], 1)
    return xy, maat / 2, niveau, diepte


def trechter_midden(t, fit):
    """Schermpositie van de mond van de centrale trechter in het veld: daar ontstaat het zwarte gat."""
    xy, _ = V.projecteer(np.array([[0.0, -0.22 * V.DIEPTE, 0.0]]), V.camera(t))
    return xy[0] * fit[0] + fit[1]


# De reeks -----------------------------------------------------------------------------------------------------------
def frame(T, p0, fit, toewijzing, L):
    ring_r, ring_a, k = toewijzing
    s = mengfactor(T)
    xyA, rA, nA, dA = V.punten(T % 12.0, p0, fit)
    if s <= 0:
        return V.teken_punten(xyA, rA, nA, dA, L)
    xyB, rB, nB, dB = zwart_gat(T, ring_r, ring_a)

    # per bolletje: binnenste eerst het gat in, en bij het terugvallen vormt de buitenrand zich eerst
    e = smooth(0.0, 1.0, (s - 0.38 * k) / 0.62)[:, None]
    middenA = trechter_midden(T % 12.0, fit)
    spil = middenA * (1 - e) + MIDDEN * e                                    # (n,2)
    pa = xyA[:, None, :] - middenA
    pb = xyB - MIDDEN
    # in poolcoördinaten rond de spil mengen, met een extra draai met de klok mee halverwege
    ra, aa = np.linalg.norm(pa, axis=-1), np.arctan2(pa[..., 1], pa[..., 0])
    rb, ab = np.linalg.norm(pb, axis=-1), np.arctan2(pb[..., 1], pb[..., 0])
    da = (ab - aa + np.pi) % (2 * np.pi) - np.pi
    draai = 1.6 * np.pi * e * (1 - e) * 4 * 0.25
    hoek = aa + da * e + draai
    straal_r = ra * (1 - e) + rb * e
    xy = spil[:, None, :] + np.stack([np.cos(hoek), np.sin(hoek)], -1) * straal_r[..., None]

    rr = np.stack([rA, rA * 0, rA * 0], 1) * (1 - e) + rB * e
    nn = nA[:, None] * (1 - e) + nB * e
    # dieptes van beide scènes op dezelfde schaal (rangorde) brengen
    da_ = (dA - dA.min()) / (np.ptp(dA) + 1e-9)
    db_ = (dB - dB.min()) / (np.ptp(dB) + 1e-9)
    dd = da_[:, None] * (1 - e) + db_ * e
    return V.teken_punten(xy.reshape(-1, 2), rr.reshape(-1), nn.reshape(-1), dd.reshape(-1), L)


_W = {}


def _init(*args):
    _W['args'] = args


def _frame(i):
    p0, fit, toewijzing, L, map_ = _W['args']
    img = frame(i / FPS, p0, fit, toewijzing, L)
    img.save(os.path.join(map_, f'{i:04d}.png'))
    return rand_leeg(img)


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'still'
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    naar = sys.argv[sys.argv.index('--naar') + 1] if '--naar' in sys.argv else 'public/video'
    os.makedirs(uit, exist_ok=True)
    p0 = V.rust()
    fit = V.passing(p0)
    toewijzing = schijf_toewijzing(p0)
    L = V.licht_camera(0.0)
    if modus == 'still':
        ts = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '6,15,24,33').split(',')]
        for T in ts:
            img = frame(T, p0, fit, toewijzing, L)
            print('T', T, 'rand leeg', rand_leeg(img))
            img.save(os.path.join(uit, f'reeks-{T:g}.png'))
        return

    frames = os.path.join(uit, 'frames-reeks')
    os.makedirs(frames, exist_ok=True)
    os.makedirs(naar, exist_ok=True)
    with Pool(os.cpu_count(), initializer=_init, initargs=(p0, fit, toewijzing, L, frames)) as pool:
        leeg = pool.map(_frame, range(N_FRAMES), chunksize=4)
    if not all(leeg):
        print('let op: bolletjes binnen de zwarte rand in frames', [i for i, v in enumerate(leeg) if not v][:20])
    basis = os.path.join(naar, 'zwaartekrachtveld-reeks')
    invoer = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames, '%04d.png')]
    vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p']
    tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an']
    codecs = {
        'av1.mp4': ['-c:v', 'libsvtav1', '-preset', '4', '-crf', '33', '-g', '240', '-movflags', '+faststart'],
        'vp9.webm': ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '33', '-row-mt', '1', '-g', '240',
                     '-deadline', 'good', '-cpu-used', '2'],
        'h264.mp4': ['-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-tune', 'animation', '-profile:v', 'high',
                     '-g', '240', '-movflags', '+faststart'],
    }
    for ext, args in codecs.items():
        subprocess.run(['ffmpeg', *invoer, *vf, *args, *tags, f'{basis}.{ext}'], check=True)
        print(ext, os.path.getsize(f'{basis}.{ext}') // 1024, 'KB')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(frames, '0000.png'), '-c:v', 'libwebp',
                    '-quality', '88', '-compression_level', '6', f'{basis}-poster.webp'], check=True)


if __name__ == '__main__':
    main()

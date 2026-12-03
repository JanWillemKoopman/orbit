"""Ruimtereeks: vijf beelden van dezelfde 3600 limegroene bolletjes die in elkaar overvloeien, als naadloze loop.

    pulsar → wormgat → zwaartekrachtveld → zwart gat → ringplaneet → (pulsar)

Elk beeld staat 4 s volledig in beeld, daarna volgt een overgang van 2 s: samen 30 s. Elk beeld heeft een eigen
klok die doorloopt tijdens de overgang ervoor en erna, zodat niets stilvalt of verspringt. Bij elke overgang
worden de bolletjes van het ene beeld aan die van het volgende gekoppeld op afstand en hoek rond het midden, zodat
ze in een draaiende beweging hun nieuwe plek vinden.

    python3 tools/zwaartekrachtveld/reeks.py still 1,5,9 [--uit map]
    python3 tools/zwaartekrachtveld/reeks.py video [--uit map] [--naar public/video]
"""

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import overgang as O  # noqa: E402
import ruimte as R  # noqa: E402
import spectaculair as V  # noqa: E402
from render import smooth, rand_leeg  # noqa: E402

FPS = 24
ZICHTBAAR, OVERGANG = 4.0, 2.0
VAK = ZICHTBAAR + OVERGANG
VOLGORDE = ['pulsar', 'wormgat', 'veld', 'zwartgat', 'ringplaneet']
TOTAAL = VAK * len(VOLGORDE)
N_FRAMES = int(round(FPS * TOTAAL))
BEELDEN = 3                                       # het zwarte gat heeft drie beelden per bolletje (lens)


class Scenes:
    def __init__(self):
        self.p0 = V.rust()
        self.fit = V.passing(self.p0)
        self.toewijzing = O.schijf_toewijzing(self.p0)
        self.L = V.licht_camera(0.0)
        # per overgang: welk bolletje van het volgende beeld bij welk bolletje van het huidige hoort
        self.koppelingen = {}
        for i, naam in enumerate(VOLGORDE):
            volgende = VOLGORDE[(i + 1) % len(VOLGORDE)]
            self.koppelingen[(naam, volgende)] = self.koppel(naam, volgende)

    def midden(self, naam, tau):
        if naam == 'veld':
            return O.trechter_midden(tau, self.fit)
        if naam == 'zwartgat':
            return O.MIDDEN
        return R.MIDDEN

    def ruw(self, naam, tau):
        """Scène in haar eigen volgorde, als (n, 3)-arrays: positie, straal, helderheid, diepte."""
        if naam == 'veld':
            xy, r, n, d = V.punten(tau, self.p0, self.fit)
        elif naam == 'zwartgat':
            return O.zwart_gat(tau + O.OVERGANG_IN[0], *self.toewijzing[:2])
        else:
            xy, r, n, d = getattr(R, naam)(tau)
        leeg = np.zeros((len(xy), BEELDEN - 1))
        return (np.repeat(xy[:, None], BEELDEN, 1), np.concatenate([r[:, None], leeg], 1),
                np.repeat(n[:, None], BEELDEN, 1), np.repeat(d[:, None], BEELDEN, 1))

    def koppel(self, van, naar):
        """Volgorde van 'naar' die aansluit op 'van': op afstand tot het midden in banden, en binnen een band op hoek."""
        if (van, naar) == ('veld', 'zwartgat'):
            return np.arange(len(self.p0))                  # het zwarte gat is al in de volgorde van het veld gebouwd
        xa = self.ruw(van, ZICHTBAAR + OVERGANG)[0][:, 0] - self.midden(van, ZICHTBAAR + OVERGANG)
        xb = self.ruw(naar, OVERGANG)[0][:, 0] - self.midden(naar, OVERGANG)
        n = len(xa)
        banden = 40

        def rangschik(p):
            r = np.linalg.norm(p, axis=-1)
            a = np.arctan2(p[:, 1], p[:, 0])
            orde = np.argsort(r, kind='stable')
            uit = []
            for b in np.array_split(orde, banden):
                uit.append(b[np.argsort(a[b], kind='stable')])
            return np.concatenate(uit)

        oa, ob = rangschik(xa), rangschik(xb)
        perm = np.empty(n, int)
        perm[oa] = ob
        return perm

def klok(i, T):
    """Eigen tijd van scène i: van 0 (begin van de overgang ernaartoe) tot 8 (einde van de overgang erna)."""
    return (T - VAK * i + OVERGANG) % TOTAAL


def frame(T, S):
    slot = int(T // VAK) % len(VOLGORDE)
    binnen = T - slot * VAK
    a = VOLGORDE[slot]
    ta = klok(slot, T)
    if binnen < ZICHTBAAR:
        xy, r, n, d = S.ruw(a, ta)
        return V.teken_punten(xy.reshape(-1, 2), r.reshape(-1), n.reshape(-1), d.reshape(-1), S.L)

    b = VOLGORDE[(slot + 1) % len(VOLGORDE)]
    tb = klok((slot + 1) % len(VOLGORDE), T)
    s = float(smooth(ZICHTBAAR, VAK, binnen))
    xa, ra, na, da = S.ruw(a, ta)
    p = S.koppelingen[(a, b)]
    xb, rb, nb, db = (v[p] for v in S.ruw(b, tb))
    ma, mb = S.midden(a, ta), S.midden(b, tb)

    # binnenste bolletjes eerst, de buitenrand volgt
    pa = xa - ma
    afst = np.linalg.norm(pa[:, 0], axis=-1)
    k = afst / (afst.max() + 1e-9)
    e = smooth(0.0, 1.0, (s - 0.35 * k) / 0.65)[:, None]
    spil = ma * (1 - e) + mb * e
    pb = xb - mb
    r_a, h_a = np.linalg.norm(pa, axis=-1), np.arctan2(pa[..., 1], pa[..., 0])
    r_b, h_b = np.linalg.norm(pb, axis=-1), np.arctan2(pb[..., 1], pb[..., 0])
    dh = (h_b - h_a + np.pi) % (2 * np.pi) - np.pi
    hoek = h_a + dh * e + 0.45 * np.pi * e * (1 - e)            # een korte draai met de klok mee
    rr = r_a * (1 - e) + r_b * e
    xy = spil[:, None, :] + np.stack([np.cos(hoek), np.sin(hoek)], -1) * rr[..., None]
    straal = ra * (1 - e) + rb * e
    niveau = na * (1 - e) + nb * e
    norm_a = (da - da.min()) / (np.ptp(da) + 1e-9)
    norm_b = (db - db.min()) / (np.ptp(db) + 1e-9)
    diepte = norm_a * (1 - e) + norm_b * e
    return V.teken_punten(xy.reshape(-1, 2), straal.reshape(-1), niveau.reshape(-1), diepte.reshape(-1), S.L)


_W = {}


def _init(map_):
    _W['S'] = Scenes()
    _W['map'] = map_


def _frame(i):
    img = frame(i / FPS, _W['S'])
    img.save(os.path.join(_W['map'], f'{i:04d}.png'))
    return rand_leeg(img)


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'still'
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    naar = sys.argv[sys.argv.index('--naar') + 1] if '--naar' in sys.argv else 'public/video'
    os.makedirs(uit, exist_ok=True)
    if modus == 'still':
        S = Scenes()
        ts = [float(v) for v in sys.argv[2].split(',')]
        for T in ts:
            img = frame(T, S)
            print('T', T, 'rand leeg', rand_leeg(img))
            img.save(os.path.join(uit, f'reeks-{T:g}.png'))
        return

    frames = os.path.join(uit, 'frames-ruimte')
    os.makedirs(frames, exist_ok=True)
    os.makedirs(naar, exist_ok=True)
    with Pool(os.cpu_count(), initializer=_init, initargs=(frames,)) as pool:
        leeg = pool.map(_frame, range(N_FRAMES), chunksize=4)
    if not all(leeg):
        print('let op: bolletjes binnen de zwarte rand in frames', [i for i, v in enumerate(leeg) if not v][:20])
    basis = os.path.join(naar, 'ruimte')
    invoer = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames, '%04d.png')]
    vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p']
    tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an']
    codecs = {
        'av1.mp4': ['-c:v', 'libsvtav1', '-preset', '4', '-crf', '34', '-g', '240', '-movflags', '+faststart'],
        'vp9.webm': ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-g', '240',
                     '-deadline', 'good', '-cpu-used', '2'],
        'h264.mp4': ['-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-tune', 'animation', '-profile:v', 'high',
                     '-g', '240', '-movflags', '+faststart'],
    }
    for ext, args in codecs.items():
        subprocess.run(['ffmpeg', *invoer, *vf, *args, *tags, f'{basis}.{ext}'], check=True)
        print(ext, os.path.getsize(f'{basis}.{ext}') // 1024, 'KB')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(frames, '0000.png'), '-c:v', 'libwebp',
                    '-quality', '88', '-compression_level', '6', f'{basis}-poster.webp'], check=True)


if __name__ == '__main__':
    main()

"""Zwaartekrachtveld: een raster van 50 x 50 limegroene bolletjes dat door twee onzichtbare bronnen wordt vervormd.

Een sterke bron staat vast in het midden; een tweede, zwakkere bron staat op een kwart van de veldbreedte van het
midden en draait (in fase 2) in twaalf seconden één keer met de klok mee rond. Beide bronnen zijn alleen af te lezen
aan de kromming van de rijen, de grootte van de bolletjes en de diepte.

    python3 tools/zwaartekrachtveld/render.py ontwerp [--uit map]     # de drie ontwerpbeelden (3, 7 en 11 uur)
"""

import math
import os
import sys

import numpy as np
from PIL import Image

# Canvas ---------------------------------------------------------------------------------------------------------------
W = H = 800
SS = 3                      # supersampling: zachte randen zonder flikkering
RAND = 80                   # minimaal zoveel px volledig zwart rondom
LUCHT = 6                   # extra veiligheid binnen die rand
N = 50                      # bolletjes per rij en per kolom


def norm(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


# Licht en kleur -----------------------------------------------------------------------------------------------------
LICHT = norm([-0.55, 0.62, 0.56])           # zacht, van linksboven en iets van voren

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


# Het veld -----------------------------------------------------------------------------------------------------------
# Veldcoördinaten: x en y van -1 tot 1 (y omhoog), z naar de kijker. Het raster staat rechtop.
CENTRAAL = dict(omlaag=0.23, naar_voren=0.40, breedte=0.46, trek=0.05)
TWEEDE = dict(straal=0.5, omlaag=0.115, naar_voren=0.20, breedte=0.19, trek=0.22)


def klokpositie(uur):
    """Positie op de wijzerplaat: 12 uur boven, 3 uur rechts, met de klok mee."""
    hoek = math.pi / 2 - uur * math.pi / 6
    return TWEEDE['straal'] * math.cos(hoek), TWEEDE['straal'] * math.sin(hoek)


def bron(X, Y, cx, cy, omlaag, naar_voren, breedte, trek):
    """Eén onzichtbare bron: trekt een zone omlaag, iets naar zich toe en naar de kijker. Gauss-profiel: eerst
    geleidelijk, dan steiler en rond het laagste punt weer vloeiend."""
    dx, dy = X - cx, Y - cy
    f = np.exp(-(dx * dx + dy * dy) / (2 * breedte * breedte))
    return f, -trek * f * dx, -trek * f * dy - omlaag * f, naar_voren * f


def veld(uur):
    g = np.linspace(-1, 1, N)
    X, Y = np.meshgrid(g, -g)                     # rij 0 bovenaan
    fc, ax, ay, az = bron(X, Y, 0, 0, **CENTRAAL)
    f2, bx, by, bz = bron(X, Y, *klokpositie(uur), **{k: v for k, v in TWEEDE.items() if k != 'straal'})
    P = np.stack([X + ax + bx, Y + ay + by, az + bz], -1)
    # grootte in px vóór perspectief: 3 aan de rand, ~4 bij de tweede bron, 5 à 6 in de centrale kromming
    maat = 3.0 + 2.55 * fc ** 2 + 1.0 * f2
    return P, maat


def oppervlaknormaal(P):
    du = np.gradient(P, axis=1)
    dv = np.gradient(P, axis=0)
    n = norm(np.cross(dv, du))
    return np.where(n[..., 2:3] < 0, -n, n)


def vouwcontrole(uur):
    """De rijen mogen elkaar nergens kruisen: de afbeelding van het raster moet overal orde houden."""
    P, _ = veld(uur)
    du = P[:, 1:, :2] - P[:, :-1, :2]
    dv = P[:-1, :, :2] - P[1:, :, :2]
    return du[..., 0].min() / (2 / (N - 1)), dv[..., 1].min() / (2 / (N - 1))


# Camera -------------------------------------------------------------------------------------------------------------
CAMERA = np.array([0.0, -0.55, 3.9])        # vrijwel recht van voren, iets onder het middelpunt
DOEL = np.array([0.0, -0.08, 0.0])


def camera_basis():
    f = norm(DOEL - CAMERA)
    r = norm(np.cross(f, [0.0, 1.0, 0.0]))
    return f, r, np.cross(r, f)


def projecteer(P):
    f, r, up = camera_basis()
    rel = P - CAMERA
    d = rel @ f
    return np.stack([(rel @ r) / d, -(rel @ up) / d], -1), d


def passing():
    """Eén vaste uitsnede voor alle beelden én de hele omloop, binnen een zwarte rand van 80 px."""
    lo, hi = np.array([np.inf] * 2), np.array([-np.inf] * 2)
    d_rand = []
    for uur in np.linspace(0, 12, 72, endpoint=False):
        P, maat = veld(uur)
        xy, d = projecteer(P.reshape(-1, 3))
        lo, hi = np.minimum(lo, xy.min(0)), np.maximum(hi, xy.max(0))
        d_rand.append(d)
    _, d0 = projecteer(np.array([[0.0, 0.0, 0.0]]))
    vrij = W - 2 * (RAND + LUCHT + 4)             # 4 = halve grootste bol
    schaal = vrij / (hi - lo).max()
    return schaal, np.array([W / 2, H / 2]) - (lo + hi) / 2 * schaal, d0[0]


# Tekenen ------------------------------------------------------------------------------------------------------------
def teken(uur, fit):
    schaal, verschuiving, d0 = fit
    P, maat = veld(uur)
    n = oppervlaknormaal(P).reshape(-1, 3)
    P, maat = P.reshape(-1, 3), maat.reshape(-1)
    xy, d = projecteer(P)
    xy = xy * schaal + verschuiving
    straal = maat / 2 * (d0 / d)

    # vlakken die naar het licht draaien zijn helderder, terugwijkende delen donkerder groen
    vlak = (n @ LICHT) / LICHT[2]
    dichtbij = P[:, 2] / (CENTRAAL['naar_voren'] + TWEEDE['naar_voren'])
    niveau = np.clip(0.72 + 0.42 * (vlak - 1) + 0.12 * dichtbij, 0.40, 1.0)

    f, r, up = camera_basis()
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


def main():
    modus = sys.argv[1] if len(sys.argv) > 1 else 'ontwerp'
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    os.makedirs(uit, exist_ok=True)
    fit = passing()
    if modus == 'ontwerp':
        for nr, uur in ((1, 3), (2, 7), (3, 11)):
            img = teken(uur, fit)
            print(f'beeld {nr} ({uur} uur): rand leeg {rand_leeg(img)}, orde rijen/kolommen {vouwcontrole(uur)}')
            img.save(os.path.join(uit, f'ontwerp-{nr}-{uur}uur.png'))


if __name__ == '__main__':
    main()

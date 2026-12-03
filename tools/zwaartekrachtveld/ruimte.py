"""Voorstellen voor een derde ruimtebeeld in dezelfde stijl (limegroene bolletjes op zwart).

Elk beeld bestaat uit precies evenveel bolletjes als het zwaartekrachtveld (60 x 60), zodat ze in elkaar kunnen
overvloeien. Elke scène is een functie van de tijd t en geeft per bolletje schermpositie, straal, helderheid en diepte.

    python3 tools/zwaartekrachtveld/ruimte.py voorstellen [--uit map]
"""

import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spectaculair as V  # noqa: E402
from render import W, H, RAND, LUCHT, LICHT, norm, smooth, rand_leeg  # noqa: E402

N = V.N * V.N                       # 3600 bolletjes
MIDDEN = np.array([W / 2, H / 2])
HALF = (W - 2 * (RAND + LUCHT + 6)) / 2          # px voor wereldmaat 1


def camera(hoogte_graden, zwenk_graden=0.0, afstand=6.0):
    h, z = math.radians(hoogte_graden), math.radians(zwenk_graden)
    pos = afstand * np.array([math.sin(z) * math.cos(h), math.sin(h), math.cos(z) * math.cos(h)])
    f = norm(-pos)
    r = norm(np.cross(f, [0.0, 1.0, 0.0]))
    return pos, f, r, np.cross(r, f)


def projecteer(P, cam, schaal=1.0):
    pos, f, r, up = cam
    rel = P - pos
    d = rel @ f
    k = np.linalg.norm(pos) / d * HALF * schaal
    return MIDDEN + np.stack([(rel @ r) * k, -(rel @ up) * k], -1), d, k / (HALF * schaal)


def belichting(n, P, cam, basis=0.62, contrast=0.55):
    """Helderheid van een oppervlak: naar het licht gekeerd fel lime, afgewend diep olijfgroen."""
    pos = cam[0]
    zicht = norm(pos - P)
    n = np.where(((n * zicht).sum(-1) < 0)[:, None], -n, n)
    return np.clip(basis + contrast * (n @ LICHT - 0.35), 0.22, 1.05)


# 1. Wormgat --------------------------------------------------------------------------------------------------------
def wormgat(t):
    """Twee trechters die in een smalle keel samenkomen (een Einstein-Rosen-brug), van opzij gezien.
    De ringen stromen langzaam door de keel van boven naar beneden."""
    nr, ns = 60, 60
    keel = 0.20
    u = ((np.arange(nr) + 0.5) / nr + t / 8.0) % 1.0                # stroomt naar beneden, periode 8 s
    y = (0.5 - u) * 2.2                                              # van +1,1 naar -1,1
    rho = keel + 0.55 * np.abs(y) ** 1.7 + 0.12 * np.abs(y)       # twee trechters, met wijde monden
    hoek = (np.arange(ns)[None, :] / ns) * 2 * np.pi + y[:, None] * 1.4 + 0.25 * t
    X = rho[:, None] * np.cos(hoek)
    Z = rho[:, None] * np.sin(hoek)
    Y = np.repeat(y[:, None], ns, 1)
    P = np.stack([X, Y, Z], -1).reshape(-1, 3) * np.array([1.0, 0.72, 1.0])
    # normaal van het omwentelingsoppervlak
    drho = np.gradient(rho, y)
    n = np.stack([np.cos(hoek), -np.repeat(drho[:, None], ns, 1), np.sin(hoek)], -1).reshape(-1, 3)
    cam = camera(22)
    xy, d, k = projecteer(P, cam, 0.88)
    niveau = belichting(norm(n), P, cam)
    rand = np.repeat(np.minimum(u, 1 - u)[:, None], ns, 1).reshape(-1)
    niveau = niveau * smooth(0.0, 0.08, rand)                        # de uiteinden lossen op in het zwart
    keelgloed = np.repeat(np.exp(-(y / 0.35) ** 2)[:, None], ns, 1).reshape(-1)
    straal = (1.4 + 0.9 * keelgloed) * k * smooth(0.0, 0.05, rand)
    return xy, straal, np.clip(niveau + 0.15 * keelgloed, 0, 1.05), d


# 2. Ringplaneet ----------------------------------------------------------------------------------------------------
def ringplaneet(t):
    """Een bol van bolletjes in breedtegraden met een brede, schuine ring met een scheiding (zoals Cassini)."""
    n_bol = 1500
    nlat = 26
    lat = np.linspace(-np.pi / 2 + 0.12, np.pi / 2 - 0.12, nlat)
    per = np.maximum(6, np.round(np.cos(lat) / np.cos(lat).sum() * n_bol)).astype(int)
    pts = []
    for la, m in zip(lat, per):
        lo = np.arange(m) / m * 2 * np.pi + 0.35 * t
        pts.append(np.stack([np.cos(la) * np.cos(lo), np.full(m, np.sin(la)), np.cos(la) * np.sin(lo)], -1))
    bol = np.concatenate(pts) * 0.46
    n_ring = N - len(bol)
    radii = np.concatenate([np.linspace(0.68, 0.86, 7), np.linspace(0.93, 1.12, 9)])
    gew = radii / radii.sum()
    aant = np.floor(gew * n_ring).astype(int)
    aant[-1] += n_ring - aant.sum()
    ring = []
    for r, m in zip(radii, aant):
        a = np.arange(m) / m * 2 * np.pi - 0.18 * t * (0.8 / r) ** 1.5
        ring.append(np.stack([r * np.cos(a), np.zeros(m), r * np.sin(a)], -1))
    ring = np.concatenate(ring)
    kant = math.radians(-22)
    rot = np.array([[math.cos(kant), -math.sin(kant), 0], [math.sin(kant), math.cos(kant), 0], [0, 0, 1]])
    P = np.concatenate([bol, ring]) @ rot.T
    cam = camera(16)
    xy, d, k = projecteer(P, cam, 0.84)
    n = np.concatenate([norm(bol), np.tile([0.0, 1.0, 0.0], (len(ring), 1))]) @ rot.T
    niveau = belichting(n, P, cam, basis=0.66)
    # de achterkant van de bol is onzichtbaar; de planeet werpt schaduw op de ring achter zich
    zicht = norm(cam[0] - P)
    achter = np.zeros(len(P), bool)
    achter[:len(bol)] = (n[:len(bol)] * zicht[:len(bol)]).sum(-1) < 0.05
    pc, _, _ = projecteer(np.zeros((1, 3)), cam, 0.84)
    in_schijf = np.linalg.norm(xy - pc[0], axis=-1) < 0.46 * HALF * 0.84
    achter |= (np.arange(len(P)) >= len(bol)) & in_schijf & (d > np.linalg.norm(cam[0]))
    straal = np.where(np.arange(len(P)) < len(bol), 1.75, 1.45) * k * ~achter
    return xy, straal, niveau, d


# 3. Spiraalstelsel -------------------------------------------------------------------------------------------------
def spiraalstelsel(t):
    """Twee spiraalarmen rond een dichte kern, schuin van boven gezien; het stelsel draait langzaam."""
    rng = np.random.default_rng(7)
    n_kern = 700
    n_arm = N - n_kern
    # armen: rijen bolletjes langs logaritmische spiralen, elke arm een bundel van evenwijdige rijen
    rijen = 9
    per = n_arm // (2 * rijen)
    pts, hel = [], []
    for arm in range(2):
        for j in range(rijen):
            s = np.linspace(0, 1, per)
            r = 0.16 + 0.92 * s ** 0.9
            breedte = (j - (rijen - 1) / 2) / rijen * 0.42 * (0.35 + s)
            a = arm * np.pi + 2.6 * np.log(r / 0.16) + breedte - 0.22 * t
            pts.append(np.stack([r * np.cos(a), 0.015 * np.sin(9 * s + j), r * np.sin(a)], -1))
            hel.append((1 - np.abs(breedte) * 2.4) * (1 - 0.55 * s))
    arm = np.concatenate(pts)
    rest = n_arm - len(arm)
    m = n_kern + rest
    kr = np.sqrt((np.arange(m) + 0.5) / m) * 0.24                  # zonnebloempatroon: rustig en gelijkmatig
    ka = np.arange(m) * math.pi * (3 - 5 ** 0.5) - 0.5 * t
    kern = np.stack([kr * np.cos(ka), 0.05 * np.cos(kr / 0.24 * np.pi / 2), kr * np.sin(ka)], -1)
    P = np.concatenate([kern, arm])
    helder = np.concatenate([0.95 - 1.2 * kr, np.concatenate(hel)])
    cam = camera(38, 0)
    xy, d, k = projecteer(P, cam, 0.98)
    niveau = np.clip(0.38 + 0.62 * helder, 0.25, 1.05)
    straal = np.concatenate([1.4 + 0.5 * (1 - kr / 0.24), np.full(len(arm), 1.55)]) * k
    return xy, straal, niveau, d


# 4. Pulsar ---------------------------------------------------------------------------------------------------------
def pulsar(t):
    """Een kleine, snel draaiende ster met magnetische veldlijnen als lussen van bolletjes en twee smalle bundels
    langs de scheve magneetas. De as draait rond als een vuurtoren."""
    as_kant = math.radians(28)
    draai = 2 * math.pi * t / 4.0
    # veldlijnen: r = L sin^2(theta) in vlakken rond de magneetas
    lijnen, n_lijn = [], 0
    vlakken = 8
    schillen = [0.6, 1.0]
    pts = []
    per = (N - 900) // (vlakken * len(schillen))
    for L in schillen:
        th = np.linspace(0.22, np.pi - 0.22, per)
        r = L * np.sin(th) ** 2
        for v in range(vlakken):
            ph = v / vlakken * 2 * np.pi
            pts.append(np.stack([r * np.sin(th) * np.cos(ph), r * np.cos(th), r * np.sin(th) * np.sin(ph)], -1))
    veld = np.concatenate(pts)
    # bundels langs de as (twee kegels), stromend naar buiten
    n_bundel = (N - 900 - len(veld)) // 2 + 450
    s = ((np.arange(n_bundel) / n_bundel * 6) + t * 0.8) % 1.0
    ring = np.arange(n_bundel) % 6
    a = ring / 6 * 2 * np.pi + s * 4
    rb = 0.03 + 0.12 * s
    b1 = np.stack([rb * np.cos(a), 0.12 + 1.15 * s, rb * np.sin(a)], -1)
    b2 = b1 * np.array([1, -1, 1])
    ster_n = N - len(veld) - 2 * n_bundel
    g = np.arange(ster_n) + 0.5
    phi = np.arccos(1 - 2 * g / ster_n)
    th = math.pi * (1 + 5 ** 0.5) * g
    ster = np.stack([np.cos(th) * np.sin(phi), np.cos(phi), np.sin(th) * np.sin(phi)], -1) * 0.12
    P = np.concatenate([ster, veld, b1, b2])
    # scheve as, rond de draaias (y)
    ca, sa = math.cos(as_kant), math.sin(as_kant)
    P = P @ np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]]).T
    cd, sd = math.cos(draai), math.sin(draai)
    P = P @ np.array([[cd, 0, sd], [0, 1, 0], [-sd, 0, cd]]).T
    cam = camera(12)
    xy, d, k = projecteer(P, cam, 0.80)
    soort = np.concatenate([np.zeros(len(ster)), np.ones(len(veld)), np.full(2 * n_bundel, 2)])
    afstand = np.linalg.norm(P, axis=-1)
    niveau = np.where(soort == 0, 1.0, np.where(soort == 1, 0.95 - 0.45 * afstand, 1.0 - 0.6 * np.concatenate(
        [np.zeros(len(ster) + len(veld)), s, s])))
    straal = np.where(soort == 0, 1.3, np.where(soort == 1, 1.35, 1.6)) * k
    return xy, straal, np.clip(niveau, 0.22, 1.05), d


SCENES = {'wormgat': wormgat, 'ringplaneet': ringplaneet, 'spiraalstelsel': spiraalstelsel, 'pulsar': pulsar}


def main():
    uit = sys.argv[sys.argv.index('--uit') + 1] if '--uit' in sys.argv else 'tools/zwaartekrachtveld/uit'
    os.makedirs(uit, exist_ok=True)
    L = V.licht_camera(0.0)
    for naam, scene in SCENES.items():
        xy, straal, niveau, d = scene(1.0)
        img = V.teken_punten(xy, straal, niveau, d, L)
        print(naam, len(xy), 'bolletjes, rand leeg', rand_leeg(img))
        img.save(os.path.join(uit, f'voorstel-{naam}.png'))


if __name__ == '__main__':
    main()

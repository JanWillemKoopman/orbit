"""Maakt de geluidseffecten en de muziekbedding van de video, volledig in code (numpy). Er zit geen opname of
sample van iemand anders in, dus de rechten liggen bij wie dit script draait.

Gebruik: python scripts/geluid.py   (schrijft naar public/sfx)
Vereist: numpy, en ffmpeg in het pad (voor de galm en de omzetting naar 48 kHz).
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 48000
UIT = Path(__file__).resolve().parent.parent / "public/sfx"
UIT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, a=0.002, d=0.1, curve=4.0):
    """Snelle aanzet, exponentieel uitsterven."""
    x = np.arange(n) / SR
    aan = np.clip(x / max(a, 1e-4), 0, 1)
    uit = np.exp(-x * curve / max(d, 1e-4))
    return aan * uit


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x, fc):
    return x - lowpass(x, fc)


def sweep_lowpass(x, f0, f1):
    """Een laagdoorlaatfilter dat van f0 naar f1 schuift (voor whooshes en risers)."""
    fc = np.geomspace(f0, f1, len(x))
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a[i]) * v + a[i] * acc
        y[i] = acc
    return y


def schrijf(naam, x, galm=None, piek=0.89, mp3=False):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * piek
    ruw = UIT / f"{naam}-ruw.wav"
    with wave.open(str(ruw), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    filt = ["-af", galm] if galm else []
    # De effecten als wav; de muziek als mp3, want die duurt een minuut.
    doel = UIT / f"{naam}.mp3" if mp3 else UIT / f"{naam}.wav"
    codec = ["-c:a", "libmp3lame", "-b:a", "192k"] if mp3 else []
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(ruw), *filt, "-ar", str(SR), "-ac", "2", *codec, str(doel)], check=True)
    ruw.unlink()
    print(naam)


# Klik van een knop: een korte tik met een kleine toon erin.
n = int(0.09 * SR)
klik = rng.normal(0, 1, n) * env(n, 0.0005, 0.012, 6) * 0.6
klik += np.sin(2 * np.pi * 2300 * t(0.09)) * env(n, 0.0005, 0.03, 5) * 0.5
klik = highpass(klik, 900)
schrijf("klik", klik, "aecho=0.6:0.3:18:0.12")

# Toetsaanslagen: vier varianten van een zachte, droge tik.
for i in range(4):
    n = int(0.05 * SR)
    x = rng.normal(0, 1, n) * env(n, 0.0003, 0.008, 5)
    x = highpass(lowpass(x, 5200 + 700 * i), 1400)
    x += np.sin(2 * np.pi * (180 + 25 * i) * t(0.05)) * env(n, 0.0005, 0.012, 5) * 0.25
    schrijf(f"toets{i + 1}", x, piek=0.5)

# Vinkje of stap klaar: een korte, ronde blip.
n = int(0.16 * SR)
f = np.linspace(1250, 1650, n)
blip = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.07, 5)
blip += np.sin(2 * np.pi * 2 * np.cumsum(f) / SR) * env(n, 0.002, 0.04, 5) * 0.15
schrijf("blip", blip, "aecho=0.7:0.4:40:0.18", piek=0.6)

# Label dat omslaat: een glijdende pop omhoog.
n = int(0.18 * SR)
f = np.geomspace(520, 980, n)
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.09, 4)
schrijf("pop", pop, "aecho=0.7:0.4:35:0.2", piek=0.6)

# Succes: twee tonen, een kwint uit elkaar, zacht uitklinkend.
d = 0.9
x = np.zeros(int(d * SR))
for start, freq in [(0.0, 880.0), (0.09, 1318.5)]:
    s = int(start * SR)
    m = len(x) - s
    tt = np.arange(m) / SR
    toon = (np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * 2 * freq * tt)) * env(m, 0.004, 0.45, 4)
    x[s:] += toon
schrijf("succes", x, "aecho=0.8:0.5:60|110:0.25|0.15", piek=0.55)

# Whoosh: ruis door een schuivend filter, aanzwellend en weer weg.
for naam, dur, f0, f1 in [("whoosh", 0.55, 300, 6000), ("whoosh-kort", 0.32, 600, 7000)]:
    n = int(dur * SR)
    x = rng.normal(0, 1, n)
    vorm = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    x = sweep_lowpass(x, f0, f1) * vorm
    x = highpass(x, 150)
    schrijf(naam, x, "aecho=0.6:0.4:30:0.2", piek=0.7)

# Opening: een lage, warme dreun met een korte glans erop.
dur = 2.2
n = int(dur * SR)
tt = t(dur)
f = 46 + 30 * np.exp(-tt * 6)
dreun = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 1.4, 3)
dreun += lowpass(rng.normal(0, 1, n), 900) * env(n, 0.001, 0.25, 5) * 0.6
glans = np.sin(2 * np.pi * 1760 * tt) * env(n, 0.01, 0.9, 4) * 0.08
schrijf("dreun", dreun + glans, "aecho=0.8:0.6:90|170:0.3|0.2", piek=0.85)

# Riser naar het logo: ruis en een toon die oplopen.
dur = 1.4
n = int(dur * SR)
tt = t(dur)
x = sweep_lowpass(rng.normal(0, 1, n), 200, 9000) * (tt / dur) ** 2
f = np.geomspace(220, 880, n)
x += np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / dur) ** 3 * 0.35
schrijf("riser", highpass(x, 120), "aecho=0.6:0.4:40:0.2", piek=0.6)

# ── Muziekbedding: een rustige synthpad met een zachte puls, 62 seconden ─────────────────────────
# Akkoorden in A mineur (Am9, Fmaj7, C, G6), elk vier tellen bij 96 bpm, met langzame aanzet en galm.
BPM = 96
tel = 60 / BPM
dur = 62.0
n = int(dur * SR)
tt = t(dur)
akkoorden = [
    [220.00, 261.63, 329.63, 392.00, 493.88],  # Am9
    [174.61, 220.00, 261.63, 329.63, 392.00],  # Fmaj7
    [196.00, 261.63, 329.63, 392.00, 523.25],  # C
    [196.00, 246.94, 293.66, 329.63, 392.00],  # G6
]
pad = np.zeros(n)
lengte = int(4 * tel * SR)
for k in range(int(np.ceil(n / lengte))):
    s = k * lengte
    e = min(n, s + lengte + int(0.8 * SR))
    m = e - s
    x = np.arange(m) / SR
    vorm = np.clip(x / 0.9, 0, 1) * np.clip((m / SR - x) / 0.9, 0, 1)
    for freq in akkoorden[k % 4]:
        for det in (-0.12, 0.12):
            fr = freq * (1 + det / 100)
            golf = 2 * ((x * fr) % 1) - 1  # zaagtand
            pad[s:e] += golf * vorm * 0.05
pad = lowpass(pad, 1100)
# Een zachte basnoot per maat en een gedempte puls op de achtsten, voor beweging zonder drukte.
bas = np.zeros(n)
puls = np.zeros(n)
for k in range(int(dur / tel)):
    s = int(k * tel * SR)
    wortel = akkoorden[(k // 4) % 4][0] / 2
    if k % 4 == 0:
        m = min(n - s, int(4 * tel * SR))
        x = np.arange(m) / SR
        bas[s:s + m] += np.sin(2 * np.pi * wortel * x) * env(m, 0.02, 2.0, 2.5) * 0.5
    for half in (0, 0.5):
        s2 = int((k + half) * tel * SR)
        m = min(n - s2, int(0.25 * SR))
        if m <= 0:
            continue
        x = np.arange(m) / SR
        puls[s2:s2 + m] += np.sin(2 * np.pi * wortel * 4 * x) * env(m, 0.003, 0.12, 5) * (0.12 if half == 0 else 0.07)
mix = pad + bas + lowpass(puls, 2500)
# In- en uitfaden.
mix *= np.clip(tt / 2.5, 0, 1) * np.clip((dur - tt) / 3.0, 0, 1)
schrijf("muziek", mix, "aecho=0.8:0.7:120|240:0.25|0.18,highpass=f=40", piek=0.7, mp3=True)

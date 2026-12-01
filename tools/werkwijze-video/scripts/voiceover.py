"""Spreekt de voice-over in met Piper (lokaal, stem nl_NL-ronnie-medium, CC0) en schrijft per zin een wav
naar public/vo plus de duur van elke zin naar src/vo-duur.json. De montage leest die duur, zodat beeld en stem
altijd samen lopen, ook als de tekst verandert.

Gebruik: python scripts/voiceover.py --model /pad/naar/nl_NL-ronnie-medium.onnx
Vereist: pip install piper-tts, en ffmpeg in het pad.
"""
import argparse
import json
import subprocess
import wave
from pathlib import Path

HIER = Path(__file__).resolve().parent.parent
p = argparse.ArgumentParser()
p.add_argument("--model", required=True)
p.add_argument("--tempo", type=float, default=0.88, help="Piper length_scale: lager is sneller")
args = p.parse_args()

script = json.loads((HIER / "src/voiceover.json").read_text())
uit = HIER / "public/vo"
uit.mkdir(parents=True, exist_ok=True)
duur = {}
for z in script["zinnen"]:
    ruw = uit / f"{z['id']}-ruw.wav"
    # Een paar woorden krijgen een uitspraakhulp (voiceover.json, "uitspraak"); de ondertitels houden de echte spelling.
    tekst = z["tekst"]
    for woord, klank in script.get("uitspraak", {}).items():
        tekst = tekst.replace(woord, klank)
    subprocess.run(
        ["python", "-m", "piper", "-m", args.model, "-f", str(ruw), "--length-scale", str(args.tempo), "--sentence-silence", "0.25"],
        input=tekst.encode(), check=True, capture_output=True,
    )
    doel = uit / f"{z['id']}.wav"
    # Stilte aan begin en eind weg, licht opgepoetst: hoog doorlaatfilter tegen rommel, zachte compressie, 48 kHz.
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(ruw), "-af",
         "silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.1,areverse,"
         "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=7",
         "-ar", "48000", "-ac", "1", str(doel)],
        check=True,
    )
    ruw.unlink()
    with wave.open(str(doel)) as w:
        duur[z["id"]] = round(w.getnframes() / w.getframerate(), 3)
    print(z["id"], duur[z["id"]], "s")
(HIER / "src/vo-duur.json").write_text(json.dumps(duur, indent=2) + "\n")
print("totaal", round(sum(duur.values()), 2), "s")

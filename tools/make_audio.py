#!/usr/bin/env python3
"""Generate audio/<id>.mp3 for phrases in data/phrases.js.

By default only makes files that are missing. Name phrase ids to remake them.

Needs: node, ffmpeg, `pip install "sherpa-onnx<2" numpy`, and the "dii" European
Portuguese voice (CC BY-NC-SA 4.0, non-commercial), unpacked anywhere:
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pt_PT-dii-high.tar.bz2

Usage: python3 tools/make_audio.py [--speed 0.83] <voice-folder> [phrase-id ...]
Listen to every new file. If one is unclear, remake it with a slightly different speed.
"""
import argparse, json, re, subprocess
from pathlib import Path

import numpy as np
import sherpa_onnx

ROOT = Path(__file__).resolve().parent.parent
args = argparse.ArgumentParser()
args.add_argument("--speed", type=float, default=0.83)
args.add_argument("voice", type=Path)
args.add_argument("ids", nargs="*")
args = args.parse_args()
voice = args.voice

js = "globalThis.self=globalThis;require(process.argv[1]);console.log(JSON.stringify(COURSE))"
course = json.loads(subprocess.check_output(["node", "-e", js, str(ROOT / "data/phrases.js")]))

tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
    model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(
            model=str(next(voice.glob("*.onnx"))),
            tokens=str(voice / "tokens.txt"),
            data_dir=str(voice / "espeak-ng-data"),
            noise_scale=0.4, noise_scale_w=0.4),
        num_threads=2)))


def variant(text, i):
    return re.sub(r"\{(.*?)\|(.*?)\}", lambda m: m.group(i + 1), text)


def render(text, out):
    if text[-1] not in ".?!":
        text += "."
    audio = tts.generate(text, speed=args.speed)
    pcm = (np.clip(np.array(audio.samples), -1, 1) * 32767).astype("<i2").tobytes()
    pad = "adelay=100,apad=pad_dur=0.2"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(audio.sample_rate),
                    "-ac", "1", "-i", "-", "-af", f"{pad},loudnorm=I=-17:TP=-1.5", "-ar", "24000",
                    "-b:a", "48k", str(out)], input=pcm, check=True)


for day in course:
    for lesson in day["lessons"]:
        for p in lesson["phrases"]:
            for i, suffix in enumerate(["", "-f"] if "{" in p["pt"] else [""]):
                out = ROOT / f"audio/{p['id']}{suffix}.mp3"
                if p["id"] in args.ids or (not args.ids and not out.exists()):
                    render(variant(p["pt"], i), out)
                    print(out.name)

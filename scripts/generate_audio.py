#!/usr/bin/env python3
"""Generate the Arabic recordings in public/audio and src/data/audioManifest.json.

Run again after adding or changing Arabic text:

    pip install piper-tts            # also needs ffmpeg on the PATH
    python scripts/generate_audio.py path/to/ar_JO-kareem-medium.onnx

Existing recordings are kept, new text is recorded, and unused files are deleted.
To re-record a text, delete its file first.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "data" / "audioManifest.json"
CARRIER = "اِسْتَمِعْ إِلَى الْكَلِمَةِ التَّالِيَةِ، "
ONE_LETTER = {"لِ": "li", "سَ": "sa"}


def split_sentences(text):
    """Same rule as splitArabicSentences in src/lib/speech.ts."""
    return [s.strip() for s in re.split(r"(?<=[.؟!])\s+", text) if s.strip()]


def collect(node, texts):
    if isinstance(node, dict):
        if isinstance(node.get("ar"), str) and "ar_no_harakat" in node:
            texts.add(node["ar"])
        for value in node.values():
            collect(value, texts)
    elif isinstance(node, list):
        for value in node:
            collect(value, texts)


def all_texts():
    texts = set()
    for path in (ROOT / "src" / "data").rglob("*.json"):
        if path != MANIFEST:
            collect(json.loads(path.read_text(encoding="utf-8")), texts)
    for path in (ROOT / "src").rglob("*.tsx"):
        texts.update(re.findall(r"\bar: '([^']+)'", path.read_text(encoding="utf-8")))
    # The news player reads sentence by sentence, so whole paragraphs are not recorded.
    paragraphs = json.loads((ROOT / "src/data/sampleNews.json").read_text(encoding="utf-8"))["paragraphs"]
    for paragraph in paragraphs:
        texts.discard(paragraph["ar"])
        texts.update(split_sentences(paragraph["ar"]))
    return sorted(texts)


def spoken_form(text):
    """What the voice should read: how the text sounds when the reader stops at its end."""
    # Tatweel only stretches the letter on screen; it has no sound.
    text = text.replace("\u0640", "").rstrip(" .")
    # The voice skips the vowel of one-letter particles, so spell their sound out.
    if text in ONE_LETTER:
        return f"[[ {ONE_LETTER[text]} ]]."
    # A final ta marbuta is read "h" at a stop (al-hukumah); the voice would say "t".
    text = re.sub("\u0629[\u064b-\u0652]*$", "\u0647\u0652", text)
    # The full stop keeps the last sound from being cut off.
    return text if text[-1] in "؟!" else text + "."


def after_carrier(samples, rate, letters):
    """Cut off the carrier phrase and keep the word after its comma."""
    frame = rate // 100  # 10 ms
    count = len(samples) // frame
    level = np.sqrt((samples[: count * frame].reshape(count, frame) ** 2).mean(axis=1))
    loud = np.flatnonzero(level > level.max() * 0.04)
    gaps = np.diff(loud)
    # The comma falls about 3.2 s in. Pauses elsewhere are inside the phrase or are the
    # closed-mouth part of letters such as doubled k, so they must not be used as the cut.
    gaps[(loud[:-1] < 308) | (loud[:-1] > 340)] = 0
    start = loud[gaps.argmax() + 1]
    # A word much longer than its letters means part of the phrase is still in it.
    if gaps.max() < 9 or not 15 <= loud[-1] - start <= 25 + 14 * letters:
        raise ValueError("no clear pause before the word")
    return samples[max(0, start - 4) * frame : (loud[-1] + 15) * frame]


def synthesize(voice, text):
    """Return (float samples, sample rate)."""

    def take(spoken, speed):
        chunks = list(voice.synthesize(spoken, SynthesisConfig(length_scale=speed)))
        return np.concatenate([c.audio_float_array for c in chunks]), chunks[0].sample_rate

    if " " in text:
        return take(spoken_form(text), 1.0)
    # Alone, a short word comes out mumbled. Spoken at the end of a phrase it is clear,
    # so single words are recorded that way and the phrase is cut off. Takes differ a
    # little, so try again when one has no clear pause.
    letters = len(re.sub("[\u0640\u064b-\u0652]", "", text))
    for _ in range(40):
        samples, rate = take(CARRIER + spoken_form(text), 1.15)
        try:
            return after_carrier(samples, rate, letters), rate
        except ValueError:
            continue
    # Some first sounds (sh) run straight on from the phrase; record those alone, slowly.
    print(f"recorded alone, listen to it: {text}")
    return take(spoken_form(text), 1.25)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    voice = PiperVoice.load(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for text in all_texts():
        name = hashlib.sha1(text.encode("utf-8")).hexdigest()[:12] + ".mp3"
        manifest[text] = name
        if (OUT / name).exists():
            continue
        samples, rate = synthesize(voice, text)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "22050", "-b:a", "48k", str(OUT / name)],
            input=samples.astype("<f4").tobytes(), check=True,
        )
    for old in OUT.glob("*.mp3"):
        if old.name not in manifest.values():
            old.unlink()
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"{len(manifest)} recordings, {sum(f.stat().st_size for f in OUT.glob('*.mp3')) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()

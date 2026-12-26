#!/usr/bin/env python3
"""Generate the Arabic recordings for the lessons, the news and the dictionary.

- Lessons, long news text, glossary: public/audio/*.mp3, listed in src/data/audioManifest.json.
- Short news, dialogues and the theory book (src/data/berita, src/data/materi):
  public/audio/berita/*.mp3 and public/audio/materi/*.mp3. The file name is written next to each
  text as "suara"; a text with "suara": null is not recorded.
- Dictionary (src/data/kamus): public/audio/kamus/*.mp3. The file name is written into each
  entry as "suara", so the main bundle does not have to carry a list of 7,000 recordings.

Run again after adding or changing Arabic text:

    pip install piper-tts            # also needs ffmpeg on the PATH
    python scripts/generate_audio.py path/to/ar_JO-kareem-medium.onnx

Existing recordings are kept, new text is recorded, and unused files are deleted.
To re-record a text, delete its file first.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "data" / "audioManifest.json"
KAMUS_OUT = OUT / "kamus"
KAMUS_DATA = ROOT / "src" / "data" / "kamus"
# Folders whose texts carry the file name of their own recording.
READING = ("berita", "materi")
CARRIER = "اِسْتَمِعْ إِلَى الْكَلِمَةِ التَّالِيَةِ، "
ONE_LETTER = {
    "لِ": "li", "لَ": "la", "سَ": "sa", "بِ": "bi", "كَ": "ka", "فَ": "fa", "وَ": "wa", "تَ": "ta",
    "أَ": "ʔa", "آ": "ʔaː",
}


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
        if path != MANIFEST and path.parent.name not in READING:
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
    """Cut off the carrier phrase. Return the word after its comma and the length of the pause."""
    frame = rate // 100  # 10 ms
    count = len(samples) // frame
    level = np.sqrt((samples[: count * frame].reshape(count, frame) ** 2).mean(axis=1))
    loud = np.flatnonzero(level > level.max() * 0.04)
    gaps = np.diff(loud)
    # The comma falls about 3.2 s in. Pauses elsewhere are inside the phrase or are the
    # closed-mouth part of letters such as doubled k, so they must not be used as the cut.
    gaps[(loud[:-1] < 290) | (loud[:-1] > 340)] = 0
    start = loud[gaps.argmax() + 1]
    # A word much longer than its letters means part of the phrase is still in it.
    if not 15 <= loud[-1] - start <= 25 + 14 * letters:
        return None, 0
    lead = min(4, gaps.max() - 1)
    return samples[(start - lead) * frame : (loud[-1] + 15) * frame], gaps.max()


def synthesize(voice, text):
    """Return (float samples, sample rate)."""

    def take(spoken, speed):
        chunks = list(voice.synthesize(spoken, SynthesisConfig(length_scale=speed)))
        return np.concatenate([c.audio_float_array for c in chunks]), chunks[0].sample_rate

    if " " in text:
        return take(spoken_form(text), 1.0)
    # Alone, a short word comes out mumbled. Spoken at the end of a phrase it is clear,
    # so single words are recorded that way and the phrase is cut off. Takes differ a
    # little, so try again when one has no clear pause. A doubled letter counts as two.
    letters = len(re.sub("[\u0640\u064b-\u0650\u0652]", "", text))
    best, longest = None, 0
    for _ in range(8):
        samples, rate = take(CARRIER + spoken_form(text), 1.15)
        word, pause = after_carrier(samples, rate, letters)
        if pause > longest:
            best, longest = word, pause
        if longest >= 9:
            break
    # Some first sounds (sh, z) follow the phrase almost at once. Their pause is short but
    # falls in the same place in every take, so the longest one is still the right cut.
    if longest >= 2:
        return best, rate
    print(f"recorded alone, listen to it: {text}")
    return take(spoken_form(text), 1.25)


def file_name(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:12] + ".mp3"


def start_worker(model):
    # One core each, so the workers do not fight over the machine.
    cores = sorted(os.sched_getaffinity(0)) if hasattr(os, "sched_getaffinity") else []
    if cores:
        os.sched_setaffinity(0, {cores[os.getpid() % len(cores)]})
    global voice
    voice = PiperVoice.load(model)


def record(job):
    text, path, bitrate = job
    samples, rate = synthesize(voice, text)
    # Write under a temporary name first: an interrupted run must not leave half a recording.
    part = Path(f"{path}.part")
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
         "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "22050", "-b:a", bitrate, "-f", "mp3", str(part)],
        input=samples.astype("<f4").tobytes(), check=True,
    )
    part.rename(path)


def dictionary_words():
    """Add the recording's file name to every dictionary entry and return all words."""
    words = set()
    for path in sorted(KAMUS_DATA.glob("*.json")):
        if path.name == "index.json":
            continue
        rows = json.loads(path.read_text(encoding="utf-8"))
        for row in rows:
            row["suara"] = file_name(row["ar"])
            words.add(row["ar"])
        lines = (json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in rows)
        path.write_text("[\n" + ",\n".join(lines) + "\n]\n", encoding="utf-8")
    return words


def name_recordings(node, texts):
    if isinstance(node, dict):
        if "ar" in node and node.get("suara", "") is not None:
            node["suara"] = file_name(node["ar"])
            texts.add(node["ar"])
        node = list(node.values())
    if isinstance(node, list):
        for value in node:
            name_recordings(value, texts)


def reading_texts(folder):
    """Add the recording's file name to every text in src/data/<folder> and return the texts."""
    texts = set()
    for path in sorted((ROOT / "src" / "data" / folder).glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        name_recordings(data, texts)
        path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return texts


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    KAMUS_OUT.mkdir(parents=True, exist_ok=True)
    texts, words = all_texts(), sorted(dictionary_words())
    jobs = [(t, OUT / file_name(t), "48k") for t in texts]
    readings = 0
    for folder in READING:
        (OUT / folder).mkdir(exist_ok=True)
        found = sorted(reading_texts(folder))
        readings += len(found)
        jobs += [(t, OUT / folder / file_name(t), "48k") for t in found]
    jobs += [(w, KAMUS_OUT / file_name(w), "32k") for w in words]
    wanted = {path for _, path, _ in jobs}
    with Pool(os.cpu_count(), start_worker, sys.argv[1:]) as pool:
        todo = [job for job in jobs if not job[1].exists()]
        for done, _ in enumerate(pool.imap_unordered(record, todo, chunksize=8), 1):
            if done % 500 == 0:
                print(f"{done}/{len(todo)}", flush=True)
    for old in OUT.rglob("*.mp3"):
        if old not in wanted:
            old.unlink()
    MANIFEST.write_text(
        json.dumps({t: file_name(t) for t in texts}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8"
    )
    size = sum(path.stat().st_size for path in wanted) / 1e6
    print(f"{len(texts)} lesson, {readings} reading and {len(words)} dictionary recordings, {size:.1f} MB")


if __name__ == "__main__":
    main()

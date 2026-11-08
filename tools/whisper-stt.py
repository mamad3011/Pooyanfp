#!/usr/bin/env python3
"""Free local word timings (faster-whisper, CPU) in the same JSON shape as tools/eleven-stt.mjs:
{"text": ..., "words": [{"text", "start", "end", "type": "word"}]}
usage: python3 tools/whisper-stt.py <audio> <out.json> [model=small.en]   (pip install faster-whisper)"""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
audio, out = sys.argv[1], sys.argv[2]
model = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "small.en", device="cpu", compute_type="int8", cpu_threads=4)
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
wav = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segs, _ = model.transcribe(wav, language="en", word_timestamps=True, beam_size=5, vad_filter=False)
words, text = [], []
for s in segs:
    text.append(s.text)
    for w in s.words:
        words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "type": "word"})
json.dump({"text": "".join(text).strip(), "words": words}, open(out, "w"), indent=0)
print(out, len(words), "words", words[-1]["end"] if words else 0)

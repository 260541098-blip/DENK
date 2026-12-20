"""Decode one mono 16 kHz signed PCM utterance without storing audio."""
import json, os, sys
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
model = Model(os.path.join(os.path.dirname(__file__), 'vosk-model-small-tr-0.3'))
rec = KaldiRecognizer(model, 16000)
parts = []
while chunk := sys.stdin.buffer.read(4000):
    if rec.AcceptWaveform(chunk):
        parts.append(json.loads(rec.Result()).get('text',''))
parts.append(json.loads(rec.FinalResult()).get('text',''))
print(' '.join(parts).strip())

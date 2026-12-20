#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -m venv tts/.venv
tts/.venv/bin/python -m pip install piper-tts==1.9.2 vosk==0.3.45
tts/.venv/bin/python -c 'import vosk, piper_tts; print("Türkçe ses bileşenleri hazır.")'

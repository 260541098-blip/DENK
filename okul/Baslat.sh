#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
export HOST="${HOST:-0.0.0.0}" PORT="${PORT:-8189}"
if command -v ollama >/dev/null && ! curl -fsS --max-time 2 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
  OLLAMA_HOST=127.0.0.1:11434 ollama serve >/dev/null 2>&1 &
  model_pid=$!
  trap 'kill "$model_pid" 2>/dev/null || true' EXIT
fi
if [[ ! -x "tts/.venv/bin/python" && -x "$PWD/../../work/voice/bin/python" ]]; then export DENK_PYTHON="$(cd ../../work/voice && pwd)/bin/python"; fi
node server.js

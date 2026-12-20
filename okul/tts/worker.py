#!/usr/bin/env python3
"""Eşit Sınıf — Kalıcı doğal Türkçe TTS işçisi (JSON-lines stdin/stdout).
Varsayılan (auto/emel/ahmet): doğal sinirsel Edge TTS (tr-TR-EmelNeural / tr-TR-AhmetNeural),
internet yoksa veya hata olursa anında yerel çevrimdışı Piper sinirsel Türkçe sesine (ONNX) düşer.
"""
import asyncio
import json
import os
import sys
import wave

VOICE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voices")
PIPER_MODELS = {
    "dfki": os.path.join(VOICE_DIR, "tr_TR-dfki-medium.onnx"),
}
EDGE_VOICES = {
    "auto": "tr-TR-EmelNeural",
    "emel": "tr-TR-EmelNeural",
    "ahmet": "tr-TR-AhmetNeural",
}

_piper_cache = {}
_has_piper = False
_has_edge = False

try:
    from piper_tts import PiperVoice, SynthesisConfig
    _has_piper = True
except Exception:
    try:
        from piper import PiperVoice, SynthesisConfig
        _has_piper = True
    except Exception:
        PiperVoice = None
        SynthesisConfig = None

try:
    import edge_tts
    _has_edge = True
except Exception:
    edge_tts = None


def get_piper(key: str):
    if not _has_piper:
        return None
    k = key if key in PIPER_MODELS and os.path.exists(PIPER_MODELS[key]) else None
    if not k:
        for cand in ("dfki", "fahrettin"):
            if os.path.exists(PIPER_MODELS[cand]):
                k = cand
                break
    if not k:
        return None
    if k not in _piper_cache:
        _piper_cache[k] = PiperVoice.load(PIPER_MODELS[k])
    return _piper_cache[k]


def synth_piper(text: str, voice_key: str, rate: float, out_wav: str):
    v = get_piper(voice_key)
    if v is None:
        raise RuntimeError("Yerel Piper Türkçe ses modeli bulunamadı.")
    length_scale = max(0.55, min(1.8, 1.0 / max(0.5, min(2.0, rate))))
    with wave.open(out_wav, "wb") as wf:
        if SynthesisConfig is not None:
            cfg = SynthesisConfig(length_scale=length_scale)
            v.synthesize_wav(text, wf, syn_config=cfg)
        elif hasattr(v, "synthesize_wav"):
            v.synthesize_wav(text, wf)
        else:
            v.synthesize(text, wf, length_scale=length_scale)
    return {"mime": "audio/wav", "engine": "piper", "path": out_wav}


async def synth_edge(text: str, voice_key: str, rate: float, out_mp3: str):
    if not _has_edge:
        raise RuntimeError("edge_tts yüklü değil.")
    vname = EDGE_VOICES.get(voice_key, "tr-TR-EmelNeural")
    pct = int(round((max(0.5, min(2.0, rate)) - 1.0) * 100))
    rate_str = f"{pct:+d}%"
    comm = edge_tts.Communicate(text, vname, rate=rate_str)
    await asyncio.wait_for(comm.save(out_mp3), timeout=5.0)
    if not os.path.exists(out_mp3) or os.path.getsize(out_mp3) < 200:
        raise RuntimeError("Edge TTS boş ses döndürdü.")
    return {"mime": "audio/mpeg", "engine": "edge", "path": out_mp3}


def handle_one(req: dict):
    text = str(req.get("text") or "").strip()
    if not text:
        raise ValueError("Metin boş.")
    voice = str(req.get("voice") or "auto")
    rate = float(req.get("rate") or 1.0)
    base = str(req.get("base") or "")
    if not base:
        raise ValueError("Çıktı yolu eksik.")

    if voice == "dfki":
        return synth_piper(text, "dfki", rate, base + ".wav")

    # Doğal Edge sinirsel sesi dene; ağ kapalı/zaman aşımıysa yerel Piper'a düş
    try:
        return asyncio.run(synth_edge(text, voice, rate, base + ".mp3"))
    except Exception:
        res = synth_piper(text, "dfki", rate, base + ".wav")
        res["fallback"] = True
        return res


def main():
    # Başlangıçta hazır durum bildir (ilk piper modelini arka planda değil ilk istekte ya da hemen yükle)
    ready = {
        "ready": True,
        "piper": _has_piper and any(os.path.exists(p) for p in PIPER_MODELS.values()),
        "edge": _has_edge,
    }
    # Yerel Piper modelini hemen belleğe al ki çevrimdışı düşüş 100ms altında olsun
    try:
        if ready["piper"]:
            get_piper("dfki")
    except Exception:
        pass
    sys.stdout.write(json.dumps(ready) + "\n")
    sys.stdout.flush()

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req_id = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            res = handle_one(req)
            out = {"id": req_id, "ok": True, **res}
        except Exception as e:
            out = {"id": req_id, "ok": False, "error": str(e)}
        sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()

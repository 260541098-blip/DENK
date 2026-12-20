"""Local speech for lesson cards via the system eSpeak NG library."""
import ctypes as c
import ctypes.util
import io
import sys
import wave

lang = sys.argv[1]
if lang not in ('en','de','fr','ar','tr'):
    raise ValueError('language')
engine = c.CDLL(ctypes.util.find_library('espeak-ng') or 'libespeak-ng.so.1')
rate = engine.espeak_Initialize(2, 0, None, 0)
if rate <= 0 or engine.espeak_SetVoiceByName(lang.encode()) != 0:
    raise RuntimeError('voice unavailable')
engine.espeak_SetParameter(1, 145, 0)
buf = io.BytesIO()
with wave.open(buf, 'wb') as stream:
    stream.setparams((1, 2, rate, 0, 'NONE', ''))
    @c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
    def write(ptr, samples, events):
        if ptr and samples:
            stream.writeframesraw(c.string_at(ptr, 2*samples))
        return 0
    engine.espeak_SetSynthCallback(write)
    text = sys.stdin.buffer.read(10000)
    if engine.espeak_Synth(text, c.c_size_t(len(text)+1), 0, 1, 0, 1, None, None) != 0:
        raise RuntimeError('speech failed')
    engine.espeak_Synchronize()
engine.espeak_Terminate()
sys.stdout.buffer.write(buf.getvalue())

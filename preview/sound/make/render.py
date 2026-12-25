"""python3 render.py caper [sound ...]   renders a style to wavs in $OUT and prints what was measured"""
import importlib, os, sys, wave, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from dsp import *
OUT = os.environ.get("OUT", "/tmp")
def save(p, y):
    d = (np.clip(y, -1, 1) * 32767).astype("<i2"); w = wave.open(p, "wb"); w.setnchannels(d.shape[1] if d.ndim > 1 else 1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes()); w.close()
def phone(x): return hp(x, 420, 4)  # roughly what an iPhone's own speaker leaves behind
def bands(x):
    m = x.mean(axis=1) if x.ndim > 1 else x; S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / SR); tot = S[(f > 30)].sum(); return [round(100 * S[(f >= a) & (f < b)].sum() / tot) for a, b in ((30, 150), (150, 500), (500, 2000), (2000, 6000), (6000, 20000))]
def music(mod): return getattr(mod, "MUSIC", None) or {"loop": (mod.loop, -19)}
def main(style, only=()):
    mod = importlib.import_module(style); os.makedirs(f"{OUT}/{style}", exist_ok=True); print(f"\n{style}   {'secs':>5} {'loud':>6} {'phone':>6} {'peak':>5}  bass/low/mid/high/air %   loudest moments (s)")
    items = {**mod.SOUNDS, **music(mod)}
    todo = [(style, k) for k in items if not only or k in only]
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for line in ex.map(one, todo): print(line)
def one(job):
        style, k = job; mod = importlib.import_module(style); tune = k in music(mod); f, tgt = {**mod.SOUNDS, **music(mod)}[k]; dsp_rng(k); t0 = time.time(); y = level(f(), tgt, tune); save(f"{OUT}/{style}/{k}.wav", y); L = loud(y); ph = loud(phone(y))
        e = env(y.mean(axis=1), 15); pk = []; z = e.copy()
        for _ in range(4): i = int(z.argmax()); pk.append(round(i / SR, 2)); z[max(0, i - int(.12 * SR)):i + int(.12 * SR)] = 0
        i = int(tune); return (f"{k:8s} {len(y) / SR:5.2f} {L[i]:6.1f} {ph[i]:6.1f} {np.abs(y).max():5.2f}  {str(bands(y)):24s}  {sorted(pk)}  ({time.time() - t0:.1f}s)")
def dsp_rng(k):
    import dsp; dsp.rng.bit_generator.state = np.random.default_rng(sum(map(ord, k))).bit_generator.state
if __name__ == "__main__": main(sys.argv[1], sys.argv[2:])

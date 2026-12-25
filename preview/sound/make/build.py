"""python3 build.py [style ...]   renders the styles and writes the mp3s and manifest.json that ../index.html plays.
Needs the CC0 notes (see fetch.py) in WAFFLE_NOTES, plus ffmpeg, numpy, scipy and numba."""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render import *
PRE = .5  # a loop's file starts with its own last half second and ends with its first, so it joins up wherever the mp3 shifts it to
def make(job):
    st, k = job; mod = importlib.import_module(st); tune = k in music(mod); f, tgt = {**mod.SOUNDS, **music(mod)}[k]; dsp_rng(k); y = level(f(), tgt, tune); n = len(y); L = loud(y)[int(tune)]; pk = float(np.abs(y).max())
    if tune: p = int(PRE * SR); y = np.concatenate([y[-p:], y, y[:p]])
    os.makedirs(f"{HERE}/../{st}", exist_ok=True); out = f"{HERE}/../{st}/{k}.mp3"
    with tempfile.TemporaryDirectory() as t: save(f"{t}/a.wav", y); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{t}/a.wav", "-c:a", "libmp3lame", "-b:a", "128k" if tune else "96k", "-joint_stereo", "1", "-map_metadata", "-1", out], check=True)
    return st, k, dict(n=len(y), loop=n if tune else 0, lufs=round(float(L), 1), peak=round(pk, 2), kb=round(os.path.getsize(out) / 1024, 1))
if __name__ == "__main__":
    M = json.load(open(f"{HERE}/../manifest.json")) if os.path.exists(f"{HERE}/../manifest.json") else {}; todo = sys.argv[1:] or ["cool", "caper", "arcade", "hall"]; [M.pop(st, 0) for st in todo]
    jobs = [(st, k) for st in todo for k in {**importlib.import_module(st).SOUNDS, **music(importlib.import_module(st))}]
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for st, k, d in ex.map(make, jobs): M.setdefault(st, {})[k] = d
    json.dump(M, open(f"{HERE}/../manifest.json", "w"), indent=1)
    for st, m in M.items(): print(st, f"sounds {sum(v['kb'] for k, v in m.items() if not v['loop']):.0f}KB  music {sum(v['kb'] for v in m.values() if v['loop']):.0f}KB")

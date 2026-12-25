"""python3 pack.py          makes every sound and writes them into ../../../index.html, as text, between the SOUNDS markers at the bottom
python3 pack.py --dry    just says how big it would be
Everything's mono: phones only have one speaker, and it halves the size."""
import base64, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render import *
import game
PAGE = os.path.abspath(HERE + "/../../../index.html"); RATE = 32000
def mp3(y, q, t):
    save(f"{t}/a.wav", y); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{t}/a.wav", "-ac", "1", "-ar", str(RATE), "-c:a", "libmp3lame", "-q:a", str(q), "-map_metadata", "-1", f"{t}/a.mp3"], check=True); return base64.b64encode(open(f"{t}/a.mp3", "rb").read()).decode()
def make(k):
    with tempfile.TemporaryDirectory() as t:
        if k.startswith("n:"): y, o = NOTES[k[2:]]; g = max(1e-6, float(np.abs(y).max()) / .8); return k[2:], [mp3(y / g, 6, t), round(len(y) / SR, 3), round(g, 3), o]
        f, tgt = game.SOUNDS[k]; dsp_rng(k); y = f().mean(axis=1); y = level(np.stack([y, y], axis=1), tgt)[:, 0]; e = np.abs(y); end = min(len(y), int(np.nonzero(e > .0012)[0][-1]) + 400); y = fade(y[:end], .0005, .02)
        return k, [mp3(y, 5, t), round(len(y) / SR, 3), round(float(loud(np.stack([y, y], axis=1))[0]), 1), round(float(np.abs(y).max()), 2)]
NOTES = {}
def setup(): NOTES.update(game.notes())
if __name__ == "__main__":
    setup(); jobs = list(game.SOUNDS) + ["n:" + k for k in NOTES]
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2), initializer=setup) as ex: R = dict(ex.map(make, jobs))
    S = {k: R[k] for k in game.SOUNDS}; N = {k: R[k] for k in NOTES}; kb = lambda d: sum(len(v[0]) for v in d.values()) / 1024
    print(f"effects {len(S)}: {kb(S):.0f}KB as text, {sum(v[1] for v in S.values()):.0f}s | notes {len(N)}: {kb(N):.0f}KB, {sum(v[1] for v in N.values()):.0f}s | as downloaded (squashed) about {(kb(S) + kb(N)) * .76:.0f}KB")
    print("loudness", {k: v[2] for k, v in S.items()}); print("peak max", max(v[3] for v in S.values())); print("biggest", sorted(((round(len(v[0]) / 1024), k) for k, v in {**S, **N}.items()), reverse=True)[:12])
    if "--dry" in sys.argv: sys.exit()
    block = '<script type="application/json" id="snds">{\n"fx":{\n' + ",\n".join(f'"{k}":["{v[0]}",{v[1]}]' for k, v in S.items()) + '\n},\n"notes":{\n' + ",\n".join(f'"{k}":["{v[0]}",{v[1]},{v[2]},{v[3]}]' for k, v in N.items()) + "\n}}</script>"
    s = open(PAGE).read(); a, b = "<!-- SOUNDS -->\n", "\n<!-- /SOUNDS -->"; i, j = s.index(a) + len(a), s.index(b); open(PAGE, "w").write(s[:i] + block + s[j:]); print("written to index.html,", round(os.path.getsize(PAGE) / 1024), "KB")

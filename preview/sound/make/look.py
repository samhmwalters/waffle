"""python3 look.py caper   a picture of every sound: pitch up the side, time along the bottom, dashed lines where the animation lands"""
import sys, os, numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from dsp import readwav, SR
MARKS = {"ask": [.25, .95, 1.8], "paper": [1.0], "waffle": [.14 + .1 * i for i in range(7)] + [.75], "real": [.14 + .1 * i for i in range(5)] + [.75], "cloak": [.55, 1.12, 2.08, 2.5], "unmask": [0, .23], "over": [.73], "drum": [3.85], "mask": [.1], "cape": [.3]}
st = sys.argv[1]; ks = "cape send ask paper waffle real cloak unmask mask points over drum win loop".split(); fig, ax = plt.subplots(4, 4, figsize=(22, 14)); OUT = os.environ["OUT"]
for a, k in zip(ax.flat, ks):
    x = readwav(f"{OUT}/{st}/{k}.wav"); a.specgram(x + 1e-7 * np.random.randn(len(x)), NFFT=2048, Fs=SR, noverlap=1536, cmap="magma", vmin=-130, vmax=-35); a.set_yscale("symlog", linthresh=200); a.set_ylim(40, 16000); a.set_title(f"{st} {k}")
    for t in MARKS.get(k, []): a.axvline(t, color="c", ls="--", lw=.8)
    w = a.twinx(); w.plot(np.arange(len(x)) / SR, x, "w", lw=.25, alpha=.6); w.set_ylim(-1, 5); w.axis("off")
plt.tight_layout(); plt.savefig(f"{OUT}/{st}.png", dpi=62)

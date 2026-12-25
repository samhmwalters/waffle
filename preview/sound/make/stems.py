"""python3 stems.py caper loop   how loud each instrument is in a sound's mix (a stand-in for ears)"""
import sys, importlib, numpy as np, dsp
from dsp import *
stems = {}; real_add = Mix.add
def add(s, y, t=0., g=1., pan=0., wet=.25):
    k = LAST[0]; z = stems.setdefault(k, np.zeros(len(s.x))); q = y; sp = 0
    if isinstance(q, tuple): q, sp = q
    i = int(round(t * SR)) - sp
    if i < 0: q = q[-i:]; i = 0
    n = min(len(q), len(z) - i)
    if n > 0: z[i:i + n] += q[:n] * g
    return real_add(s, y, t, g, pan, wet)
Mix.add = add
mod = importlib.import_module(sys.argv[1]); f = {**mod.SOUNDS, **(getattr(mod, "MUSIC", None) or {"loop": (mod.loop, 0)})}[sys.argv[2]][0]; f()
tot = sum(stems.values()); L0 = loud(tot)
print(f"all: loudest {L0[0]:.1f}  overall {L0[1]:.1f}")
for k, z in sorted(stems.items(), key=lambda q: -loud(q[1])[1]): a = loud(z); print(f"  {k:14s} loudest {a[0] - L0[0]:+6.1f}   when playing {a[1] - L0[1]:+6.1f}")

"""The audio toolkit behind preview/sound: real CC0 notes, synths made from scratch, rooms, and a loudness meter.
Notes are MIDI numbers (60 = middle C). Times are seconds. Everything is worked out at 44.1kHz."""
import glob, os, struct
from math import gcd
import numpy as np
from numba import njit
from scipy.signal import butter, sosfilt, fftconvolve, lfilter, resample_poly

SR = 44100
RAW = os.environ.get("WAFFLE_NOTES", os.path.join(os.path.dirname(os.path.abspath(__file__)), "notes"))
rng = np.random.default_rng(7)
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


# ---------- the real notes ----------
def readwav(p):
    b = open(p, "rb").read(); i = 12; fmt = data = None; sub = b""
    while i + 8 <= len(b):
        cid, n = b[i:i + 4], struct.unpack("<I", b[i + 4:i + 8])[0]
        if cid == b"fmt ": fmt = struct.unpack("<HHIIHH", b[i + 8:i + 24]); sub = b[i + 32:i + 34]
        if cid == b"data": data = b[i + 8:min(len(b), i + 8 + n)]; break
        i += 8 + n + (n & 1)
    tag, ch, sr, _, _, bits = fmt; by = bits // 8; d = data[:len(data) // (by * ch) * (by * ch)]
    if by == 2: x = np.frombuffer(d, "<i2") / 32768.
    elif by == 3:
        a = np.frombuffer(d, np.uint8).reshape(-1, 3).astype(np.int32); v = a[:, 0] | a[:, 1] << 8 | a[:, 2] << 16
        x = np.where(v & 0x800000, v - 0x1000000, v) / 8388608.
    elif tag == 3 or sub == b"\x03\x00": x = np.frombuffer(d, "<f4").astype(float)
    else: x = np.frombuffer(d, "<i4") / 2147483648.
    x = x.reshape(-1, ch).mean(axis=1)
    return x if sr == SR else resample_poly(x, SR // gcd(sr, SR), sr // gcd(sr, SR))


def env(x, ms=8):
    n = max(1, int(SR * ms / 1000)); return np.sqrt(np.convolve(x * x, np.ones(n) / n, "same") + 1e-20)


def truepitch(x, midi):  # the note's real tuning, within a semitone of what the file name says
    y = x[int(.05 * SR):int(.45 * SR)]
    if len(y) < 4000: y = x
    S = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); f0 = 440 * 2 ** ((midi - 69) / 12)
    c = f0 * 2 ** (np.linspace(-.7, .7, 281) / 12); s = sum(np.interp(c * h, f, S) / h ** .3 for h in range(1, 7))
    return midi + 12 * np.log2(c[s.argmax()] / f0)


FILES = {os.path.basename(p).split("__")[-1][:-4]: p for p in glob.glob(RAW + "/*.wav")}
_cache = {}


def raw(name):
    """One recording: silence trimmed off, and the moment it 'speaks' noted, so notes can be lined up by ear-time not file-time."""
    if name not in _cache:
        x = readwav(FILES[name]); m = np.abs(x); on = max(0, int(np.argmax(m > m.max() * .02)) - 60); x = x[on:].copy(); x[:40] *= np.linspace(0, 1, 40)
        x = sosfilt(butter(2, 25, "hp", fs=SR, output="sos"), x)
        e = env(x[:int(.6 * SR)]); x /= max(1e-6, e.max()); _cache[name] = (x, int(np.argmax(e > e.max() * .35)))
    return _cache[name]


def _inst(pattern, notes, off=2):
    out = []
    for n in notes.split():
        key = n.split("_")[0]; pc, octv = (key[:2], key[2:]) if "#" in key else (key[0], key[1:]); out.append((12 * (int(octv) + off) + PC[pc], pattern.replace("*", n)))
    return out


INST = {
    "tpt": _inst("Sum_SHTrumpet_stac_*_v3_rr1", "C3 D#3 F3 G3 A#3 D4 F4 A4 C5"), "tptS": _inst("Sum_SHTrumpet_susvib_*_v2_rr1", "C3 D#3 G3 A#3 D4 F4 A4 C5"),
    "harmon": _inst("Sum_SHTrumpet_harmonM-sus_*_v3_rr1", "A#2 C3 D#3 G#3 A#3 D4 F4"), "straight": _inst("Sum_SHTrumpet_straightM-sus_*_v3_rr1", "C3 D3 G3 A#3 D4"),
    "fall": _inst("Trombone_Fall_*", "D#2_2 F2_2 A#2_1 A#1_1 C2_1 G1_1 G2_1"), "tbn": _inst("tenortbn_stac_*_v4_rr1", "A#0 F1 A#1 F2 A#2 D3 F3"), "tbnS": _inst("tenortbn_sus_*_v3_1", "F1 A#1 D2 F2 C3 F3"),
    "buzz": _inst("Trombone_Buzz_*", "C2_v2_1 F1_v2_1 A#2_v2_1"), "tuba": _inst("Tuba3_stac_*_v2_rr1_Sum", "A#0 D#1 F1 A#1 D2 F2 A#2"), "sax": _inst("BrettTenor_Staccato_Main_*", "A#1_vl2_rr5 C2_vl2_rr1 D2_vl2_rr4 E2_vl2_rr1 G#2_vl2_rr1 A2_vl2_rr4 C3_vl2_rr4 D3_vl2_rr5 E3_vl2_rr3 G#3_vl2_rr1 A#3_vl2_rr4 C4_vl2_rr3 D4_vl2_rr2 E4_vl2_rr4"),
    "bass": _inst("BKCtbss_Pizz_*_rr1", "E0_v3 F#0_v3 G0_v3 A#0_v3 C1_v3 D1_v1 E1_v3 F#1_v1 G#1_v1 A1_v1 C#2_v1 E2_v1"), "vibes": _inst("Vibes_hard_*_v3_rr1_Main", "F2 C3 G3 D4 A4"),
    "harpsi": _inst("ZuckermannKitHarpsi_Lute_Sus_*_rr1", "C3 D3 F#3 A#3 C4 D4 E4"), "xylo": _inst("Xylo_Hard_*_ff_01_far", "C4 G4 C5 G5 C6"), "glock": _inst("glock_medium_*_01", "C5 G5 C6 C7"),
    "rec": _inst("SopRecorder_Stac_*_rr1_Main", "D4 E4 F#4 G#4 A#4 C5 D5 E5"), "recS": _inst("SopRecorder_Sus_*_rr1_Main", "C5 E5 G5"), "clar": _inst("DCClar_stac_*_v3_rr1_sum", "D2 F2 A#2 D3 F3 A#3 D4 F4"),
    "bsn": _inst("PSBassoon_*_v2_rr1", "F1 A1 C2 E2 G2 A2 C3 E3"), "picc": _inst("piccolo_*_staccato1", "A#4 A#5 G5"), "pno": _inst("Player_vl2_rr1_*", "F1 A1 C#2 F2 A2 C#3 F3 A3 C#4 F4 A4"),
}
_tuned = {}
LAST = ["?"]  # what was fetched last, so stems.py can say how loud each instrument is


def shift(x, ratio):
    n = int(len(x) / ratio); return np.interp(np.arange(n) * ratio, np.arange(len(x)), x)


def note(inst, midi, dur=None, rel=.06, detune=0., nth=0, scoop=0.):
    """One note, tuned, cut to length. Returns (sound, samples before it speaks). nth=1 uses the second-nearest recording, so doubled parts differ."""
    LAST[0] = inst; s = sorted(INST[inst], key=lambda q: abs(q[0] - midi))[min(nth, len(INST[inst]) - 1)]; x, sp = raw(s[1])
    if s[1] not in _tuned: _tuned[s[1]] = truepitch(x, s[0]) if inst not in ("fall", "buzz") else s[0]
    r = 2 ** ((midi + detune / 100 - _tuned[s[1]]) / 12)
    if scoop:
        n = int(len(x) / r); k = r * 2 ** (scoop * np.exp(-np.arange(n) / (.045 * SR)) / 12); y = np.interp(np.cumsum(k), np.arange(len(x)), x, right=0)
    else: y = shift(x, r)
    sp = int(sp / r)
    if dur is not None:
        n = min(len(y), sp + int(dur * SR)); m = min(len(y) - n, int(rel * SR)); y = y[:n + m].copy()
        if m > 0: y[n:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    y = y.copy(); y[-min(200, len(y)):] *= np.linspace(1, 0, min(200, len(y)))
    return y, sp


def hit(name, rate=1., dur=None, rel=.05):
    LAST[0] = name[:12]; x, sp = raw(name); y = shift(x, rate) if rate != 1 else x.copy()
    if dur is not None and len(y) > int((dur + rel) * SR): n = int(dur * SR); m = int(rel * SR); y = y[:n + m]; y[n:] *= np.linspace(1, 0, m) ** 1.5
    return y, int(sp / rate)


# ---------- filters and shapes ----------
@njit(cache=True)
def _svf(x, fc, q, mode):
    lo = bp = 0.; y = np.empty_like(x)
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 20000.) / 44100.); k = 1. / q[i]; a = 1. / (1. + g * (g + k))
        v = (x[i] - lo - (g + k) * bp) * a; b = g * v + bp; bp = g * v + b; l = g * b + lo; lo = g * b + l
        y[i] = l if mode == 0 else (b * k if mode == 1 else v)
    return y


def svf(x, fc, q=.8, mode="lp"):
    n = len(x); a = lambda v: np.full(n, float(v)) if np.isscalar(v) else np.asarray(v, float)[:n]
    return _svf(np.asarray(x, float), a(fc), a(q), {"lp": 0, "bp": 1, "hp": 2}[mode])


def lp(x, f, o=2): return sosfilt(butter(o, f, "lp", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "hp", fs=SR, output="sos"), x, axis=0)
def bpf(x, a, b, o=2): return sosfilt(butter(o, [a, b], "bp", fs=SR, output="sos"), x, axis=0)


def shelf(x, f, db):  # high shelf
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c, al = np.cos(w), np.sin(w) / 2 * np.sqrt(2)
    b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
    a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


T = lambda d: np.arange(int(d * SR)) / SR
def curve(d, pts):  # straight lines through (time, value)
    p = np.array(pts, float); return np.interp(T(d), p[:, 0], p[:, 1])
def gcurve(d, pts): p = np.array(pts, float); return np.exp(np.interp(T(d), p[:, 0], np.log(p[:, 1])))  # the same, but even in pitch
def ad(d, a, dec): t = T(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / dec)
def noise(d): return rng.standard_normal(int(d * SR)) * .3
def sat(x, k=1.5): return np.tanh(x * k) / np.tanh(k)
def fade(x, a=.002, b=.01):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(b * SR)); w = np.ones(len(x)); w[:n] = np.linspace(0, 1, n); w[-m:] *= np.linspace(1, 0, m); return (x.T * w).T


# ---------- synths ----------
@njit(cache=True)
def _saw(f, ph):
    y = np.empty(len(f)); p = ph
    for i in range(len(f)):
        dt = f[i] / 44100.; v = 2. * p - 1.
        if p < dt: q = p / dt; v -= q + q - q * q - 1.
        elif p > 1. - dt: q = (p - 1.) / dt; v -= q * q + q + q + 1.
        y[i] = v; p += dt
        if p >= 1.: p -= 1.
    return y


def _f(f, d): return np.full(int(d * SR), float(f)) if np.isscalar(f) else np.asarray(f, float)
def saw(f, d=None, ph=None): f = _f(f, d) if d else f; return _saw(f, rng.random() if ph is None else ph)
def pulse(f, d=None, w=.5): f = _f(f, d) if d else f; p = rng.random(); return (_saw(f, p) - _saw(f, (p + w) % 1)) * .7
def sine(f, d=None, ph=0.): f = _f(f, d) if d else f; return np.sin(2 * np.pi * np.cumsum(f) / SR + ph)
def tri(f, d=None): f = _f(f, d) if d else f; p = np.cumsum(f) / SR; return 2 * np.abs(2 * (p % 1) - 1) - 1
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def cloth(d, amp, lo=350, hi=3800, flap=17, depth=.8):
    """Fabric moving: rushing air, chopped by an uneven flap. amp is its loudness curve."""
    n = int(d * SR); x = noise(d + .1)[:n]; t = T(d)[:n]; w = np.cumsum(flap * (1 + .5 * np.interp(t, np.linspace(0, d, 12), rng.standard_normal(12)))) / SR
    f = np.clip(np.interp(t, np.linspace(0, d, 9), rng.random(9)), 0, 1); am = 1 - depth * (.5 + .5 * np.cos(2 * np.pi * w)) ** 1.5
    a = np.clip(amp[:n], 0, None); fc = lo + (hi - lo) * a / max(a.max(), 1e-6) * (.6 + .4 * f)
    return svf(x, fc, .9, "bp") * a * am * 2.2


def whoosh(d, peak, lo=300, hi=3500, q=1.3, tail=2.2):
    t = T(d); a = np.where(t < peak, (t / peak) ** 2, np.exp(-(t - peak) / (d - peak) * tail * 2)); return fade(svf(noise(d), lo + (hi - lo) * a, q, "bp") * a * 2.5, .005, .05)


# ---------- rooms ----------
def make_ir(d, bright=6000, pre=.008, early=6, low=200, seed=3):
    r = np.random.default_rng(seed); n = int((d * 1.3 + pre) * SR); out = np.zeros((n, 2)); t = np.arange(n) / SR
    for c in (0, 1):
        x = r.standard_normal(n) * 10 ** (-3 * np.maximum(0, t - pre) / d) * (t > pre); x = sosfilt(butter(1, [low, bright], "bp", fs=SR, output="sos"), x)
        for k in range(early): i = int((pre + r.uniform(.002, .045)) * SR); x[i] += r.choice([-1, 1]) * r.uniform(4, 9) * (1 - k / early / 1.6)
        out[:, c] = x
    return out / np.sqrt((out ** 2).sum(axis=0).mean())


IR = {"studio": make_ir(.75, 7000, .006), "hall": make_ir(1.5, 3600, .016, 9, 260, 5), "plate": make_ir(1.1, 9000, .004, 3, 350, 9), "tiny": make_ir(.22, 6000, .002, 5, 250, 11)}


class Mix:
    """A stereo mixing desk. add() puts a sound in at a time, done() adds the room, warms it up and stops it clipping."""
    def __init__(s, d): s.n = int(d * SR); s.x = np.zeros((s.n + SR * 4, 2)); s.w = np.zeros(s.n + SR * 4)

    def add(s, y, t=0., g=1., pan=0., wet=.25):
        sp = 0
        if isinstance(y, tuple): y, sp = y
        i = int(round(t * SR)) - sp
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), len(s.x) - i)
        if k <= 0: return s
        a = (pan + 1) * np.pi / 4; s.x[i:i + k, 0] += y[:k] * g * np.cos(a) * 1.2; s.x[i:i + k, 1] += y[:k] * g * np.sin(a) * 1.2; s.w[i:i + k] += y[:k] * g * wet; return s

    def play(s, inst, midi, t, dur=None, g=1., pan=0., wet=.25, **k):
        for m in (midi if isinstance(midi, (list, tuple)) else [midi]): s.add(note(inst, m, dur, **k), t, g, pan, wet)
        return s

    def done(s, room="studio", amount=1., drive=1., tail=.4, loop=False, air=0.):
        wet = np.stack([fftconvolve(s.w, IR[room][:, c])[:len(s.x)] for c in (0, 1)], axis=1); y = s.x + wet * amount
        if loop: over = y[s.n:2 * s.n]; y = y[:s.n].copy(); y[:len(over)] += over
        else: y = fade(y[:s.n + int(tail * SR)], .0005, tail * .8 + .02)
        if air: y = shelf(y, 5000, air)
        y = hp(y, 30) if not loop else hp(np.concatenate([y, y]), 30)[len(y):]
        pk = np.abs(y).max(); return sat(y / pk * drive * .9, 1.) if pk else y


# ---------- how loud is it? (the same sums as the broadcast standard, BS.1770) ----------
def kweight(x):
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], x, axis=0)


def loud(x, win=.4):
    """(loudest 0.4 seconds, overall) in LUFS"""
    if x.ndim == 1: x = x[:, None]
    if len(x) < win * SR: x = np.concatenate([x, np.zeros((int(win * SR) - len(x) + 10, x.shape[1]))])
    p = kweight(x) ** 2; c = np.cumsum(np.vstack([np.zeros(p.shape[1]), p]), axis=0); n = int(win * SR); h = int(.1 * SR)
    b = np.array([(c[i + n] - c[i]).sum() / n for i in range(0, len(x) - n, h)] or [p.sum() / n]); L = -.691 + 10 * np.log10(b + 1e-12)
    g = b[L > -70]; m = -.691 + 10 * np.log10(g.mean() + 1e-12) if len(g) else -99; g = b[L > max(-70, m - 10)]; return L.max(), (-.691 + 10 * np.log10(g.mean() + 1e-12) if len(g) else -99)


def limit(x, ceil=.89, look=.002, rel=.06):
    """Turns down just the peaks that would clip, a moment before they arrive."""
    m = np.abs(x).max(axis=1) if x.ndim > 1 else np.abs(x); need = np.minimum(1, ceil / np.maximum(m, 1e-9)); n = int(look * SR)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, 2 * n + 1); g = _rel(g, np.exp(-1 / (rel * SR))); g = np.convolve(np.pad(g, (n, n), "edge"), np.ones(2 * n + 1) / (2 * n + 1), "valid"); g = np.minimum(g, 1)
    return (x.T * g).T


@njit(cache=True)
def _rel(g, k):
    y = np.empty_like(g); v = 1.
    for i in range(len(g)): v = g[i] if g[i] < v else 1. - (1. - v) * k if 1. - (1. - v) * k < g[i] else g[i]; y[i] = v
    return y


def level(x, target, whole=False):
    """Set to a loudness, then limited. Goes round a few times because limiting changes the loudness."""
    for _ in range(4): x = limit(x * 10 ** ((target - loud(x)[1 if whole else 0]) / 20))
    return x

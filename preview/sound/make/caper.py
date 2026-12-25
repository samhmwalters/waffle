"""Style 1: CAPER. A 1960s spy big band. Real trumpets, trombones, sax, double bass, vibes, bongos."""
from dsp import *

LETTERS = [i * .1 + .14 for i in range(7)]  # when each letter of the headline lands, from the sound's start. The big shake is at .75


# ---------- the band ----------
def snap(m, t, g=.5, pan=.2):
    x, sp = hit("SoloClap_vl2", 1.55); y = bpf(x, 900, 7000)[:int(.09 * SR)]; r = ad(.09, .0008, .014) * (sine(2050, .09) + .6 * sine(3150, .09)) * .5
    n = min(len(y), len(r)); m.add((fade(y[:n] * .75 + r[:n], .0005, .03), sp), t, g * 2.3, pan, .35)
def hat(m, t, g=.12, open_=False): m.add(hit("HiHat_HitO_rr1_Mid", 1.05, .28, .12) if open_ else hit("HiHat_HitC_v3_rr1_Mid", 1.1, .07), t, g * 1.8, -.3, .1)
def ride(m, t, g=.1): m.add(hit("susCymb1_hit_stick_mp1", 1.12, .5, .5), t, g, .35, .15)
def snare(m, t, g=.4, name="Snare2_HitSN_v7_rr1_Mid"): m.add(hit(name, 1.08, .28, .1), t, g * 2.3, .08, .25)
def ghost(m, t, g=.1): m.add(hit("Snare2_HitSN_v5_rr1_Mid", 1.1, .16), t, g * 2.2, .08, .2)
def kick(m, t, g=.5): m.add(hit("BDrumNew_hit_v5_rr1_Sum", 1.5, .22, .1), t, g * 1.6, 0, .1); m.add((fade(noise(.012) * ad(.012, .0005, .004), .0003, .004), 0), t, g * .8)
def tom(m, t, g=.4, hi=False): m.add(hit("TomH_HitS_v4_rr1_Mid" if hi else "TomL_HitS_v4_rr1_Mid", 1.1, .4, .2), t, g * 1.9, -.25 if hi else .25, .25)
def bongo(m, t, g=.3, hi=True, mute=False): m.add(hit({(1, 0): "BongoH_Hit1_v3_rr1_Mid", (1, 1): "BongoH_HitMuted1_v3_rr1_Mid", (0, 0): "BongoL_Hit1_v3_rr1_Mid", (0, 1): "BongoL_HitMuted2_v3_rr1_Mid"}[(int(hi), int(mute))], 1.12, .25), t, g * 2.2, -.45, .25)
def crash(m, t, g=.35, short=False, dur=1.6): m.add(hit("cymbal_crash1_short1", 1, .35, .15) if short else hit("cymbal_crash1_ff2", 1.05, dur, .8), t, g, .15, .2)
def timp(m, t, midi=43, g=.5, dur=.8): m.add(hit("Timpani4_Hit_v4_rr1_Sum", 2 ** ((midi - 47.2) / 12), dur, .3), t, g * 1.5, 0, .3)
def bass(m, t, n, dur=.3, g=.8):
    y, sp = note("bass", n, dur, .05); y = y + .5 * sat(hp(y, 140) * 3, 1.2)  # growl on top, so small speakers can hear it
    m.add((y, sp), t, g, 0, .06)


def brass(m, notes, t, dur=.12, g=.5, fall=False, sus=False, wet=.3, bright=0.):
    """A section stab. Each note is two players, slightly apart. sus holds it, fall drops off the end."""
    for j, n in enumerate(notes):
        i = "tpt" if n >= 60 else "tbn"; pan = (.5 if n >= 60 else -.5) * (1 - j * .1)
        for k in (0, 1):
            d = rng.uniform(-.006, .006); y, sp = note(i, n, dur if not sus else min(dur, .3), .09 if sus else .05, detune=rng.uniform(-7, 7), nth=k)
            m.add((shelf(y, 3000, bright) if bright else y, sp), t + d, g * .5, pan + .12 * k, wet)
        if sus:
            y, sp = note("tptS" if n >= 60 else "tbnS", n, dur, .1, detune=rng.uniform(-5, 5)); e = np.minimum(1, .45 + np.arange(len(y)) / (.35 * SR)); m.add((y * e, sp), t, g * .7, pan * .8, wet)
        if fall and n >= 50: y, sp = note("fall", n - (12 if n > 66 else 0), .5, .15); m.add((y, sp), t + dur - .02, g * .55, pan, wet)


def wah(n, dur, shape, g=1., detune=0):
    """A plunger-muted trumpet: shape is how open the plunger is (0 to 1) over the note."""
    y, sp = note("straight", n, dur, .07, detune); t = np.arange(len(y)) / SR - sp / SR; o = np.interp(t, *zip(*shape))
    return (svf(y, 420 * 6.5 ** o, 2.6, "bp") * 1.3 + lp(y, 700) * .25 + y * .14 * o) * g, sp


def swell(m, t, d, g=.3):  # a cymbal that swells up to a moment
    x = raw("susCymb1_cresc_1.5s")[0]; pk = int(np.argmax(env(x, 30))); y = x[max(0, pk - int(d * SR)):pk].copy(); y *= np.linspace(0, 1, len(y)) ** 1.6; m.add((fade(y, .01, .02), 0), t, g, .2, .15)


def roll(name, d, a0, a1, start=1.):  # a drum roll that grows
    x = raw(name)[0]; s = int(start * SR); y = x[s:s + int(d * SR)]; return fade(y * np.geomspace(a0, a1, len(y)), .02, .02), 0


# ---------- the sounds ----------
def tap(): m = Mix(.16); snap(m, .004, .9, 0); return m.done("tiny", tail=.05)


def pop():
    m = Mix(.4); bongo(m, .012, .8); m.play("vibes", 72, .02, .22, .5, .1, .35); m.play("vibes", 79, .055, .2, .28, .2, .35); return m.done(tail=.2)


def slam():
    m = Mix(.5); kick(m, .01, 1.); tom(m, .01, .55); snare(m, .01, .5); brass(m, [48, 55, 60, 63], .012, .08, .38); m.play("tuba", 36, .01, .1, .5); return m.done(tail=.3, drive=1.4)


def cape():
    d = .95; m = Mix(d); a = curve(d, [(0, 0), (.06, .25), (.27, 1), (.42, .6), (.62, .5), (.95, 0)]); m.add(cloth(d, a, 260, 2900, 15), 0, 1., 0, .15); m.add(cloth(d, curve(d, [(0, 0), (.12, .1), (.36, .8), (.6, .3), (.95, 0)]), 700, 5200, 23), 0, .45, .3, .2)
    swell(m, .02, .3, .22); m.add(fade(sine(gcurve(.5, [(0, 70), (.25, 150), (.5, 60)])) * curve(.5, [(0, 0), (.24, 1), (.5, 0)])), .05, .35); return m.done("tiny", tail=.15)


def send():  # the hood goes on: a sweep of cloth, then two sneaky plucks and a muted "wah"
    m = Mix(1.05); m.add(cloth(.34, curve(.34, [(0, 0), (.1, .5), (.2, 1), (.34, 0)]), 300, 3600, 19), 0, .9); m.add(fade(sine(gcurve(.12, [(0, 190), (.12, 70)])) * ad(.12, .002, .04)), .2, .6); m.add(lp(noise(.1) * ad(.1, .002, .025), 1500), .2, .8)
    bass(m, .34, 43, .14, .9); bass(m, .5, 42, .12, .9); bass(m, .66, 36, .35, 1.); snap(m, .66, .5)
    for n, p in ((70, .25), (75, .4), (78, .1)): m.add(wah(n, .34, [(0, 0), (.1, .15), (.2, 1), (.36, .1)], .42), .66, .7, p, .35)
    return m.done(tail=.35)


def ask():  # .25 "Real…" lands, .95 "or waffle?" lands, then it hangs until the paper arrives at 1.8
    m = Mix(1.85); brass(m, [51, 58, 63, 67, 70], .25, .16, .5); kick(m, .25, .7); m.play("tuba", 39, .25, .16, .6); snap(m, .6, .4)
    bongo(m, .72, .4, False); bongo(m, .8, .45); bongo(m, .875, .5)
    brass(m, [48, 54, 57, 63, 66], .95, .2, .55); kick(m, .95, .9); tom(m, .95, .5); m.play("tuba", 36, .95, .3, .7)
    for n, p in ((75, .3), (78, .45)): m.add(wah(n, .55, [(0, 1), (.12, .1), (.3, 1), (.5, 0)], .5), 1.0, .5, p, .3)
    m.add(roll("Timpani3_Roll_v5_rr1_Sum", .8, .12, .6), 1.05, .55); m.add(roll("Snare2_rollSN_v4_rr1_Mid", .7, .06, .45), 1.15, .5, .1); return m.done(tail=.12)


def spin_times():  # when the paper's rotation passes each half turn (it spins 900 degrees in the first second, slowing down)
    u = np.linspace(0, 1, 4000); bz = lambda s, a, b: 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3; x, y = bz(u, .22, .36), bz(u, .55, 1); return [float(np.interp(k / 5, y, x)) for k in (.35, 1, 2, 3, 4)]


def paper():  # it spins in with a whoosh for every half turn, and slaps down at 1.0
    m = Mix(1.35)
    for k, t in enumerate(spin_times()): w = .13 + .035 * k; m.add(whoosh(w * 1.7, w * .75, 350, 2400 + 500 * k, 1.1), max(0, t - w * .4), .5 + .13 * k, (-1) ** k * .5, .15)
    m.add(roll("Snare2_rollSN_v4_rr1_Mid", .98, .08, .7), .02, .6, .1); m.add(roll("Timpani4_Roll_v5_rr1_Sum", .98, .15, .7), .02, .4)
    for i, n in enumerate((60, 62, 63, 65, 67, 68, 70, 71)): m.play("sax", n, .46 + i * .066, .07, .16 + .035 * i, -.3); m.play("tpt", n + 12, .46 + i * .066, .06, .08 + .03 * i, .35)
    swell(m, .1, .9, .3); m.add(hit("slapstick_rr1", .9, .2), 1.0, .7, 0, .3); kick(m, 1.0, 1.1); snare(m, 1.0, .6, "Snare2_HitSN_v9_rr1_Mid"); crash(m, 1.0, .3, True); return m.done(tail=.25, drive=1.3)


def waffle():  # a note tumbling down for each letter, a great big flat landing on the shake, then the trumpets laugh at you
    m = Mix(2.); run = [84, 83, 82, 81, 80, 79, 78]
    for i, (t, n) in enumerate(zip(LETTERS, run)):
        brass(m, [n - 12, n], t - .02, .07, .34, bright=2); m.play("xylo", n, t, .1, .25, -.2); (bongo if i % 2 else tom)(m, t, .35)
    brass(m, [46, 52, 56, 62, 66], .75, .2, .75, fall=True); m.play("tuba", 34, .75, .4, .9); kick(m, .75, 1.2); timp(m, .75, 41, .6); snare(m, .75, .5, "Snare2_HitSN_v9_rr1_Mid"); crash(m, .75, .4, True)
    for t, d, n in ((1.02, .14, 74), (1.2, .14, 73), (1.38, .62, 72)):
        sh = [(0, .1), (d * .35, 1), (d, .05)] if d < .3 else [(0, .1), (.09, 1), (.2, .15), (.31, 1), (.42, .1), (.52, .8), (.62, 0)]
        for k, p in ((0, .35), (-4, -.35)): m.add(wah(n + k, d, sh, .8), t, .75, p, .3)
        m.play("tbn", n - 27, t, d * .8, .3, -.4)
    return m.done(tail=.35, drive=1.25)


def real():  # the same run going up, in a major key, into a proper ta-daa
    m = Mix(2.); run = [72, 74, 76, 77, 79, 81, 83]
    for i, (t, n) in enumerate(zip(LETTERS, run)): brass(m, [n - 12, n] if i < 5 else [n], t - .02, .07, .32, bright=2); m.play("glock", n + 12, t, .3, .14, .3, .4); ghost(m, t, .16 + .05 * i); ghost(m, t + .05, .1 + .04 * i)
    brass(m, [48, 55, 60, 64, 67, 72, 76, 84], .75, .85, .55, sus=True, bright=2); m.play("tuba", 36, .75, .7, .7); kick(m, .75, 1.1); timp(m, .75, 48, .7); snare(m, .75, .5, "Snare2_HitSN_v9_rr1_Mid"); crash(m, .75, .45)
    for i, n in enumerate((96, 100, 103, 108)): m.play("glock", n, .78 + i * .06, .5, .16, .3, .5)
    brass(m, [55, 60, 64, 67, 72, 76, 79], 1.68, .1, .55, bright=2); kick(m, 1.68, .9); snare(m, 1.68, .5); return m.done(tail=.6, drive=1.2)


def cloak():  # 0 it rattles, .55 to 1.1 it lifts, it hangs there, 2.08 it gets whipped away, 2.5 lights on
    m = Mix(2.5); sh = np.arange(int(.62 * SR)) / SR
    m.add(fade(svf(noise(.62), 1500, .8, "bp") * (.5 + .5 * np.sin(2 * np.pi * 11.1 * sh)) ** 2 * np.linspace(.4, 1, len(sh)) * 1.5), 0, .55)
    for k in range(7): bongo(m, .02 + k * .09, .14 + .05 * k, k % 2 == 0, True)
    m.add(cloth(.6, curve(.6, [(0, 0), (.15, .2), (.38, 1), (.6, 0)]), 300, 3000, 9), .6, .55)
    for i, n in enumerate((60, 63, 66, 69, 72, 75, 78, 81)): m.play("vibes", n, .74 + i * .05, .5, .17 + .02 * i, -.3 + i * .08, .5); m.play("harpsi", n, .74 + i * .05, .12, .11, .3, .3)
    bass(m, .74, 36, .3, .8)
    for t, n in ((1.18, 42), (1.54, 43), (1.9, 42)): bass(m, t, n, .2, .95); snap(m, t + .18, .32)
    for n, p in ((75, .3), (81, .45)):
        y, sp = note("harmon", n, 1.0, .06); y = y * (1 + .35 * np.sin(2 * np.pi * 7 * np.arange(len(y)) / SR)) * np.linspace(.35, 1, len(y)); m.add((y, sp), 1.12, .3, p, .4)
    m.add(roll("Snare2_rollSN_v4_rr1_Mid", .9, .04, .6), 1.6, .5, .1); swell(m, 1.7, .8, .4); m.add(whoosh(.46, .38, 300, 5200, 1.2, 6), 2.06, .9, .2); return m.done(tail=.08)


def unmask():  # a grab at 0 (lights on), the name lands at .23
    m = Mix(1.6); brass(m, [55, 60, 63, 67, 72], 0.01, .07, .5); snare(m, .01, .5); kick(m, .01, .5); snare(m, .12, .25)
    ch = [48, 55, 58, 63, 67, 74, 79, 84]; brass(m, ch, .23, .62, .6, fall=True, sus=True, bright=1.5); m.play("tuba", 36, .23, .5, .8); m.play("sax", [51, 58, 62], .23, .4, .3, -.3)
    kick(m, .23, 1.2); timp(m, .23, 48, .7); snare(m, .23, .6, "Snare2_HitSN_v9_rr1_Mid"); crash(m, .23, .5); return m.done(tail=.5, drive=1.3)


def mask():  # the mask pings off and tumbles away
    m = Mix(.85); f = hit("flexatone_slap1", 1.3, .55, .2); m.add(f, .1, .5, .3, .3); m.add(whoosh(.3, .1, 600, 3800), .05, .4, .2); m.add(hit("slapstick_rr2", 1.3, .06), .1, .3)
    for i, n in enumerate((84, 80, 77, 73, 69, 65)): m.play("vibes", n, .26 + i * .055, .12, .24 - i * .02, .3 - i * .1, .4)
    return m.done(tail=.25)


def points():  # the gold waffle spins in: a bright little run on the vibes and bells
    m = Mix(.75); [(m.play("glock", n, .02 + i * .05, .5, .5, .2 * i - .2, .45), m.play("vibes", n - 12, .02 + i * .05, .4, .5, -.2 * i + .2, .4)) for i, n in enumerate((84, 88, 91, 96))]
    snap(m, .17, .6); bongo(m, .02, .4); return m.done(tail=.45, air=2)


def over():  # overtaking: a rip up as they jump, a thump as they land at .73
    m = Mix(1.2); [m.play("tpt", n, .02 + i * .058, .055, .3 + .03 * i, .3) for i, n in enumerate((67, 69, 71, 72, 74, 76, 77, 79, 81, 82))]; [m.play("sax", n, .02 + i * .058, .06, .28, -.3) for i, n in enumerate((55, 57, 59, 60, 62, 64, 65, 67, 69, 70))]
    m.add(whoosh(.75, .35, 300, 2600), 0, .5); brass(m, [48, 55, 60, 64, 70, 76, 79], .73, .13, .6, bright=1.5); kick(m, .73, 1.); snare(m, .73, .5); crash(m, .73, .3, True); return m.done(tail=.35, drive=1.2)


def drum():  # who's won? 3.85 seconds of drums and a bass creeping up, cut dead just before the cloak comes off
    d = 3.85; m = Mix(d); m.add(roll("Timpani3_Roll_v5_rr1_Sum", d - .06, .1, .75, 0), 0, .6); m.add(roll("Snare2_rollSN_v4_rr1_Mid", d - .06, .05, .8, 0), 0, .75, .1); swell(m, d - 1.05, 1.0, .5)
    st = 60 / 132 / 2
    for i in range(int((d - .2) / st)): t = i * st; bass(m, t, 36 + i // 2 + (12 if i % 2 else 0), st * .7, .55 + .03 * i); (snap(m, t, .3) if i % 2 else bongo(m, t, .3))
    for i, t in enumerate((1.9, 2.5, 2.95, 3.3, 3.52, 3.7)): brass(m, [54 + i, 60 + i, 66 + i], t, .07, .22 + .05 * i)
    y = m.done(tail=.01); return y


def win():  # the full band
    m = Mix(4.9); b = 60 / 138; t0 = .23
    brass(m, [55, 60, 64, 67, 72], .01, .07, .5); snare(m, .01, .5); snare(m, .12, .3)
    tune = [(0, 1.2, 79, (48, 55, 60, 64, 70, 76)), (1.62, .3, 76, (64, 67)), (2, .5, 79, (67, 70)), (2.62, .3, 81, (69, 72)), (3, .9, 82, (54, 60, 64, 70, 76)), (4, .5, 81, (69, 72)), (4.62, .3, 79, (67, 70)), (5, .5, 76, (64, 67)), (5.62, .5, 79, (55, 60, 64, 70)),
            (6.62, .3, 81, (53, 60, 65, 69, 72, 77)), (7.62, .3, 83, (55, 62, 65, 71, 74, 79))]
    for bt, d, n, ch in tune:
        t = t0 + bt * b; long_ = d > .8; brass(m, [n, *ch], t, d * b, .42, sus=long_, bright=2); snare(m, t, .35); kick(m, t, .7)
    walk = [36, 40, 43, 45, 46, 45, 43, 40, 41]
    for i, n in enumerate(walk[:8]): bass(m, t0 + i * b, n, b * .85, .9)
    for i in range(8): ride(m, t0 + i * b, .22); ride(m, t0 + (i + .62) * b, .14) if i % 2 else None; snap(m, t0 + i * b, .4) if i % 2 else None
    te = t0 + 8.62 * b; [tom(m, te - .3 + k * .075, .35 + .07 * k, k < 2) for k in range(4)]
    brass(m, [48, 55, 60, 64, 70, 74, 79, 84], te, .75, .62, fall=True, sus=True, bright=2); m.play("tuba", 36, te, .6, .8); kick(m, te, 1.2); timp(m, te, 48, .8); snare(m, te, .6, "Snare2_HitSN_v9_rr1_Mid"); crash(m, te, .6); crash(m, t0, .4); timp(m, t0, 48, .6); m.play("glock", [96, 100, 103], te + .02, .6, .16, .3, .4)
    return m.done(tail=.8, drive=1.25)


# ---------- the tune ----------
def loop():
    bpm = 132; b = 60 / bpm; B = 4 * b; bars = 16; m = Mix(bars * B); r = np.random.default_rng(3)
    sw = lambda bar, beat: bar * B + (np.floor(beat) + (.62 if beat % 1 == .5 else beat % 1)) * b  # swung
    hum = lambda s=.004: r.uniform(-s, s)
    I, I2 = [36, 39, 41, 42], [43, 42, 41, 39]; F, F2 = [41, 44, 46, 47], [48, 47, 46, 44]; walk = [I, I2, I, I2, F, F2, I, I2, [44, 48, 51, 48], [43, 47, 50, 41], I, [43, 41, 39, 38], I, I2, I, [43, 44, 45, 47]]
    for k, w in enumerate(walk):
        for i, n in enumerate(w): bass(m, k * B + i * b + hum(), n, b * .8, .8 if i % 2 == 0 else .7)
        if k % 2: bass(m, sw(k, 3.5), w[3] - 1 if k != 15 else 35, b * .25, .6)
    for k in range(bars):  # drums: ride, snaps on two and four, bongos chattering
        for i in range(4): ride(m, k * B + i * b, .15 if i % 2 else .19); snap(m, k * B + i * b, .34) if i % 2 else None
        for h in (1.5, 3.5): ride(m, sw(k, h), .1)
        hat(m, k * B + b, .1); hat(m, k * B + 3 * b, .1); kick(m, k * B, .5); kick(m, sw(k, 2.5), .32) if k % 2 else None
        for h, hi, g, mu in ((0, 1, .16, 1), (.5, 1, .1, 1), (1, 1, .2, 0), (1.5, 0, .13, 1), (2, 1, .15, 1), (2.5, 0, .2, 0), (3, 0, .14, 1), (3.5, 1, .2, 0)): bongo(m, sw(k, h) + hum(.003), g * r.uniform(.8, 1.15), hi, mu)
    for k, ch in enumerate([[63, 69, 74]] * 4 + [[63, 68, 72]] * 2 + [[63, 69, 74]] * 2 + [[60, 66, 72], [59, 65, 70]] + [[63, 69, 74]] * 2):  # vibes, on the off beats
        m.play("vibes", ch, sw(k, 1.5), .25 * b, .12, .4, .4); m.play("vibes", ch, sw(k, 3.5) if k % 2 else sw(k, 3), .3 * b, .1, .4, .4)
    muted = {0: [(.5, 75, .4), (1, 74, .4), (1.5, 75, .4), (2, 72, 1.4)], 1: [(1.5, 67, .4), (2, 69, .9), (3, 67, .6)], 2: [(.5, 75, .4), (1, 74, .4), (1.5, 77, .4), (2, 75, .9), (3, 72, .5)], 3: [(1, 70, .4), (1.5, 69, .4), (2, 67, 1.6)],
             6: [(.5, 79, .4), (1, 78, .4), (1.5, 79, .4), (2, 75, 1.4)], 7: [(1, 74, .4), (1.5, 72, .4), (2, 69, 1.6)]}
    for k, l in muted.items():
        for h, n, d in l: y, sp = note("harmon", n, d * b, .07, scoop=-.5 if d > .8 else 0); m.add((y, sp), sw(k, h), .4, -.25, .4)
    low = {4: [(0, 65, .35), (.5, 68, .4), (1.5, 72, .45), (2, 70, .4), (2.5, 68, .4), (3.5, 65, .4)], 5: [(0, 68, 1.3), (2, 65, .4), (2.5, 63, .4), (3, 60, .8)], 8: [(0, 68, .35), (.5, 72, .4), (1, 75, .4), (1.5, 78, 1.2), (3, 75, .7)], 9: [(0, 74, .35), (.5, 71, .4), (1.5, 67, 1.1), (3, 65, .4), (3.5, 62, .4)]}
    for k, l in low.items():
        for h, n, d in l: m.play("sax", n - 12, sw(k, h) + hum(), d * b, .42, -.35); m.play("tbn", n - 12, sw(k, h) + hum(), d * b, .38, -.1); m.play("sax", n, sw(k, h) + hum(), d * b, .24, .3)
    for k, h, ch, d in ((10, 0, [63, 69, 74, 79], .25), (10, 1.5, [63, 69, 74, 79], .25), (11, 2.5, [59, 65, 68, 74, 80], .25)): brass(m, ch, sw(k, h), d * b, .24)
    brass(m, [58, 64, 68, 73, 79], sw(11, 3), .5 * b, .26, fall=True); snare(m, sw(11, 2.5), .2); snare(m, sw(11, 3), .26)
    lick = {12: [(.5, 72, 75), (1.5, 75, 79), (2.5, 77, 81), (3.5, 78, 82)], 13: [(0, 79, 84), (1.5, 75, 79), (2.5, 72, 75)], 14: [(.5, 72, 75), (1.5, 75, 79), (2.5, 77, 81), (3, 79, 84)]}  # vibes take over
    for k, l in lick.items():
        for h, x, y in l: m.play("vibes", [x, y], sw(k, h), .8 * b, .3, .25, .45); m.play("harpsi", [x - 12, y - 12], sw(k, h), .3 * b, .13, -.3, .3)
    for h, c, g in ((0, 0, .17), (1, 1, .19), (2, 2, .22), (2.5, 3, .24), (3, 4, .27), (3.5, 5, .3)): brass(m, [55 + c, 59 + c, 65 + c, 70 + c], sw(15, h), .28 * b, g); snare(m, sw(15, h), .12 + .04 * c)
    return m.done("studio", .9, 1.15, loop=True)


SOUNDS = {"tap": (tap, -27), "pop": (pop, -21), "slam": (slam, -16), "cape": (cape, -21), "send": (send, -17), "ask": (ask, -14.5), "paper": (paper, -14.5), "waffle": (waffle, -11.5), "real": (real, -11.5),
          "cloak": (cloak, -17), "unmask": (unmask, -11.5), "mask": (mask, -19), "points": (points, -16), "over": (over, -14), "drum": (drum, -14.5), "win": (win, -11.5)}

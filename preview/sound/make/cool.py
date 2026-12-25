"""Style 1, second go: CAPER, CALMER. A small late-night band instead of a big brash one. After Sam's notes on the first go: weird, repetitive, over the top.
So: no comedy "wah" trumpets, no runs of notes, the full band only for Real! and the winner, several versions of anything that repeats, and quiet music under the reveal."""
from caper import *

b = 60 / 116; B = 4 * b  # one beat and one bar. All the music shares a speed and a key (C minor), so pieces can follow each other
def bass(m, t, n, dur=.3, g=.8):  # the same double bass, with a second player an octave up so a laptop or phone still has something to play
    y, sp = note("bass", n, dur, .05); m.add((shelf(y, 350, 5), sp), t, g * .62, 0, .06); y, sp = note("bass", n + 12, dur * .9, .05); m.add((shelf(hp(y, 170), 500, 5), sp), t, g * .62, .08, .12)
def click(m, t, g=.5, pan=.2):  # a finger snap, mostly the real recording
    x, sp = hit("SoloClap_vl2", 1.5); y = bpf(x, 800, 6000)[:int(.09 * SR)]; r = ad(.09, .0008, .012) * sine(2050, .09) * .18; n = min(len(y), len(r)); m.add((fade(np.tanh((y[:n] + r[:n]) * 1.6) / 1.6, .001, .03), sp), t, g * 2.2, pan, .35)
def thump(m, t, g=1.): kick(m, t, .8 * g); tom(m, t, .4 * g); bass(m, t, 36, .3, .8 * g)
def band(m, notes, t, dur=.16, g=.5, hold=False, wet=.3): brass(m, notes, t, dur, g, sus=hold, wet=wet)
def drop(m, notes, t, g=.5):  # trombones sliding off the end of a note, exactly as recorded
    for i, n in enumerate(notes): y, sp = note("fall", n, .75, .2); m.add((y, sp), t, g, -.4 + .25 * i, .3)


# ---------- the sounds ----------
def tap(): m = Mix(.14); click(m, .004, .9, 0); return m.done("tiny", tail=.05)
def believe(n): return lambda: _believe(n)
def _believe(n): m = Mix(.4); m.play("vibes", n, .01, .3, .6, .05, .3); bongo(m, .01, .28, True, True); return m.done(tail=.25)
def slam(): m = Mix(.45); thump(m, .01, .8); ghost(m, .01, .7); band(m, [48, 55, 60], .012, .07, .34); return m.done(tail=.25)


def capes(lo, hi, flap):
    def f():
        d = .8; m = Mix(d); m.add(cloth(d, curve(d, [(0, 0), (.08, .2), (.27, 1), (.45, .45), (.8, 0)]), lo, hi, flap), 0, 1., 0, .12); return m.done("tiny", tail=.1)
    return f


def send():  # the hood goes on, then three quiet steps away
    m = Mix(1.); m.add(cloth(.34, curve(.34, [(0, 0), (.1, .5), (.2, 1), (.34, 0)]), 280, 2600, 19), 0, .8); m.add(lp(noise(.1) * ad(.1, .002, .025), 1300), .2, .6)
    for t, n in ((.34, 43), (.5, 39), (.66, 36)): bass(m, t, n, .13 if t < .6 else .4, .7)
    click(m, .66, .5); return m.done(tail=.3)


def ask():  # .25 "Real…", .95 "or waffle?", then nothing but a low roll until the paper at 1.8
    m = Mix(1.85); band(m, [51, 55, 60], .25, .18, .4); thump(m, .25, .7); band(m, [48, 54, 57], .95, .22, .45); thump(m, .95, .85)
    m.add(roll("Timpani3_Roll_v5_rr1_Sum", .8, .1, .5), 1.05, .5); return m.done(tail=.1)


def paper():  # a whoosh each half turn, and a slap at 1.0
    m = Mix(1.3)
    for k, t in enumerate(spin_times()): w = .13 + .035 * k; m.add(whoosh(w * 1.7, w * .75, 300, 1900 + 350 * k, 1.), max(0, t - w * .4), .5 + .12 * k, (-1) ** k * .45, .12)
    m.add(roll("Snare2_rollSN_v4_rr1_Mid", .96, .05, .5), .02, .45, .1); m.add(hit("slapstick_rr1", .85, .2), 1., .9, 0, .25); thump(m, 1., .9); return m.done(tail=.2)


def waffle():  # a tap for each letter, then the trombones slide off a cliff
    m = Mix(1.7)
    for i, t in enumerate(LETTERS[:6]): ghost(m, t, .16 + .05 * i); bongo(m, t, .16 + .04 * i, i % 2 == 0, True)
    band(m, [46, 51, 55], .75, .2, .4); drop(m, [48, 51, 55, 58], .75, .55); m.play("tuba", 36, .75, .45, .8); thump(m, .75, 1.1); snare(m, .75, .4); return m.done(tail=.3)


def waffleq():  # the quick ones: just the slide. It lands at .2
    m = Mix(1.); ghost(m, .02, .2); ghost(m, .11, .28); drop(m, [48, 53, 58], .2, .5); m.play("tuba", 36, .2, .25, .6); thump(m, .2, .9); ghost(m, .2, .5); return m.done(tail=.25)


def real():  # the first two notes of the tune, played by everyone. The full band, because it only happens once a round
    m = Mix(1.9)
    for i, t in enumerate(LETTERS[:5]): ghost(m, t, .14 + .07 * i)
    band(m, [55, 67, 79], .56, .12, .45); band(m, [48, 55, 60, 64, 67, 72, 76, 84], .75, .8, .52, True); m.play("tuba", 36, .75, .6, .7); thump(m, .75, 1.1); timp(m, .75, 48, .5); snare(m, .75, .5, "Snare2_HitSN_v9_rr1_Mid"); crash(m, .75, .35)
    m.play("glock", [84, 91], .77, .6, .14, .3, .4); return m.done(tail=.6)


def cloaks(flap):  # 0 it rattles, .55 to 1.1 it lifts, it hangs (the music's creeping underneath), 2.08 it's gone and so is the music, 2.5 lights on
    def f():
        m = Mix(2.5); s = np.arange(int(.6 * SR)) / SR; m.add(fade(svf(noise(.6), 1100, .8, "bp") * (.5 + .5 * np.sin(2 * np.pi * 11.1 * s)) ** 2 * np.linspace(.4, 1, len(s)) * 1.3), 0, .5)
        m.add(cloth(.6, curve(.6, [(0, 0), (.15, .2), (.38, 1), (.6, 0)]), 280, 2300, flap), .6, .6)
        swell(m, 1.75, .74, .28); m.add(whoosh(.46, .38, 280, 3800, 1.1, 6), 2.06, .8, .15); return m.done(tail=.08)
    return f


def unmasks(low, chord):  # lights on at 0, the name lands at .23. One short chord, a different one each time
    def f(): m = Mix(1.); ghost(m, .01, .4); ghost(m, .12, .25); band(m, chord, .23, .2, .5); m.play("tuba", low, .23, .25, .7); thump(m, .23, 1.); snare(m, .23, .45); crash(m, .23, .25, True); return m.done(tail=.4)
    return f


def mask(): m = Mix(.6); m.add(whoosh(.36, .12, 500, 2800, 1.), .03, .55, .2); m.play("vibes", 79, .14, .1, .22, .2, .3); m.play("vibes", 72, .26, .2, .2, -.1, .3); return m.done(tail=.2)
def points(): m = Mix(.5); m.play("vibes", 79, .02, .12, .5, -.1, .3); m.play("vibes", 84, .11, .4, .55, .1, .35); m.play("glock", 96, .11, .4, .22, .1, .4); return m.done(tail=.35)


def over():  # up they go, and they land at .73
    m = Mix(1.1); m.add(whoosh(.73, .5, 280, 2200, 1.), .02, .6); [bass(m, .1 + i * .155, n, .12, .8) for i, n in enumerate((36, 39, 41, 43))]; band(m, [48, 55, 60, 63, 67], .73, .14, .45); thump(m, .73); snare(m, .73, .35); return m.done(tail=.3)


def drum():  # who's won? A roll, and a bass that gets quicker. It stops dead
    d = 3.85; m = Mix(d); m.add(roll("Timpani3_Roll_v5_rr1_Sum", d - .06, .1, .7, 0), 0, .55); m.add(roll("Snare2_rollSN_v4_rr1_Mid", d - .06, .04, .7, 0), 0, .7, .1); swell(m, d - 1., .95, .35)
    t = .1; i = 0
    while t < d - .15: bass(m, t, (36, 39, 41, 42)[i % 4] + 12 * (i // 12), .16, .6 + .02 * i); t += .5 * .93 ** i if .5 * .93 ** i > .17 else .17; i += 1
    return m.done(tail=.01)


def win():  # the whole band plays the tune's opening, once, and gets out
    m = Mix(4.); q = 60 / 126; t0 = .23; band(m, [55, 67, 79], .01, .1, .45); ghost(m, .01, .4); ghost(m, .12, .4)
    tune = [(0, 1.6, [48, 55, 60, 64, 67, 72, 84]), (2, .45, [53, 60, 65, 69, 77, 81]), (2.62, .45, [55, 62, 65, 71, 79, 83]), (4, .3, [48, 55, 60, 64, 72, 76]), (4.62, 1.5, [48, 55, 60, 64, 69, 72, 76, 84])]
    for bt, d, ch in tune: t = t0 + bt * q; band(m, ch, t, d * q, .5, d > 1); thump(m, t, .9); snare(m, t, .45)
    for i, n in enumerate((36, 40, 41, 43)): bass(m, t0 + i * q, n, q * .85, .8); ride(m, t0 + i * q, .2)
    te = t0 + 4.62 * q; [tom(m, te - .38 + k * .095, .3 + .06 * k, k < 2) for k in range(4)]; m.play("tuba", 36, t0, .5, .7); m.play("tuba", 36, te, .6, .7); crash(m, t0, .35); crash(m, te, .45); timp(m, te, 48, .6); m.play("glock", [84, 91, 96], te + .02, .6, .13, .3, .4)
    return m.done(tail=.8)


# ---------- the music ----------
sw = lambda bar, beat: bar * B + (np.floor(beat) + (.62 if beat % 1 == .5 else beat % 1)) * b  # swung


def tune():  # 24 bars, 50 seconds: a muted trumpet, then a trombone, then the vibes, then a gap. Lots of space
    bars = 24; m = Mix(bars * B); r = np.random.default_rng(5); hum = lambda s=.005: r.uniform(-s, s)
    A = [[(0, 36, 1.7), (2, 43, 1.6)], [(0, 36, .9), (1, 39, .9), (2, 41, .9), (3, 43, .9)], [(0, 44, 1.7), (2, 39, 1.6)], [(0, 43, 1.7), (2, 38, .9), (3, 35, .9)], [(0, 36, 1.7), (2, 43, 1.6)], [(0, 36, .9), (1, 38, .9), (2, 39, .9), (3, 36, .9)], [(0, 38, .9), (1, 44, .9), (2, 43, .9), (3, 41, .9)], [(0, 36, 1.7), (2, 43, .9), (3, 35, .9)]]
    A2 = [[(0, 36, 1.7), (2, 39, .9), (3, 43, .9)], [(0, 45, .9), (1, 43, .9), (2, 39, 1.6)], [(0, 44, .9), (1, 48, .9), (2, 46, .9), (3, 44, .9)], [(0, 43, 1.7), (2, 47, .9), (3, 43, .9)], [(0, 36, 1.7), (2, 43, 1.6)], [(0, 46, .9), (1, 45, .9), (2, 43, .9), (3, 39, .9)], [(0, 38, 1.7), (2, 43, 1.6)], [(0, 36, .9), (1, 43, .9), (2, 42, .9), (3, 41, .9)]]
    C = [[(0, 41, 1.7), (2, 48, 1.6)], [(0, 41, .9), (1, 43, .9), (2, 44, .9), (3, 41, .9)], [(0, 36, 1.7), (2, 43, 1.6)], [(0, 36, .9), (1, 34, .9), (2, 33, .9), (3, 31, .9)], [(0, 32, 1.7), (2, 39, 1.6)], [(0, 44, .9), (1, 43, .9), (2, 41, .9), (3, 39, .9)], [(0, 38, 1.7), (2, 43, 1.6)], [(0, 43, .5)]]
    for k, bar in enumerate(A + A2 + C):
        for h, n, d in bar: bass(m, sw(k, h) + hum(), n, d * b * .9, .78 if h == 0 else .68)
    for k in range(bars):
        last = k == 23
        for i in (1, 3): click(m, sw(k, i) + hum(.003), .3 if not last else .4)
        if last: continue
        for i in range(4): ride(m, sw(k, i) + hum(.003), (.13 if i % 2 else .1) * r.uniform(.8, 1.15))
        if k % 2 or k >= 16: ride(m, sw(k, 1.5), .06); ride(m, sw(k, 3.5), .07)
        if k % 8 == 7: ghost(m, sw(k, 2.5), .1); ghost(m, sw(k, 3.5), .13)
        if k % 4 == 0: kick(m, sw(k, 0), .3)
    ch = [[63, 69, 74], [63, 69, 74], [60, 66, 72], [59, 65, 69], [63, 69, 74], [63, 69, 72], [60, 65, 68], [63, 69, 74]]; ch = ch + ch + [[60, 63, 68], [60, 65, 68], [63, 67, 74], [63, 69, 72], [60, 66, 72], [60, 66, 72], [60, 65, 68], None]
    for k, c in enumerate(ch):
        if c and k < 16: m.play("vibes", c, sw(k, 3.5 if k % 2 else 2.5 if k % 4 else 3) + hum(), .5 * b, .1, .4, .4)
        elif c: m.play("tbn", [n - 12 for n in c], sw(k, 1.5), .22 * b, .1, -.4, .35)
    one = {0: [(1, 67, .45), (1.5, 72, 1.9)], 1: [(2.5, 70, .4), (3, 69, .8)], 2: [(1, 68, .45), (1.5, 72, 1.9)], 3: [(1, 74, .45), (1.5, 71, 1.6)], 4: [(1, 67, .45), (1.5, 72, 1.6)], 5: [(1, 75, .9), (2, 74, .45), (2.5, 72, 1.1)], 6: [(0, 74, .9), (1.5, 68, .45), (2, 71, 1.5)], 7: [(0, 72, 2.2)]}
    two = {0: [(1, 55, .45), (1.5, 60, 1.9)], 2: [(0, 63, .9), (1.5, 60, 1.6)], 3: [(1, 62, .45), (1.5, 59, 1.6)], 4: [(1, 55, .45), (1.5, 60, .9), (3, 63, .8)], 6: [(0, 62, .9), (1.5, 56, .45), (2, 59, 1.4)], 7: [(0, 60, 1.6)]}
    for k, l in one.items():
        for h, n, d in l: y, sp = note("harmon", n, d * b, .1); m.add((y, sp), sw(k, h) + hum(), .26, -.2, .45)
    for k, l in two.items():
        for h, n, d in l: y, sp = note("tbnS", n, d * b, .12); m.add((lp(y, 1700), sp), sw(8 + k, h) + hum(), .34, -.25, .4)
    for k, l in {9: [(1, 75, .4), (1.5, 74, .4), (2, 72, 1)], 13: [(1, 79, .4), (1.5, 77, .4), (2, 75, 1)], 16: [(0, 72, 1), (1, 75, .5), (1.5, 80, 2)], 17: [(2, 79, .5), (2.5, 77, 1)], 18: [(0, 75, 1), (1.5, 74, .5), (2, 72, 2)], 20: [(0, 72, 1), (1, 75, .5), (1.5, 78, 2)], 21: [(2, 77, .5), (2.5, 75, 1)], 22: [(0, 74, 1), (1.5, 72, .5), (2, 71, 2)]}.items():
        for h, n, d in l: m.play("vibes", n, sw(k, h) + hum(), d * b, .27, .25, .45)
    return m.done("studio", .9, loop=True)


def beds(level_):  # under the reveal. No tune, just someone creeping about. Every answer adds a player, so it builds
    def f():
        m = Mix(8 * B); r = np.random.default_rng(20 + level_); hum = lambda s=.004: r.uniform(-s, s); L = level_
        creep = [[(0, 36), (1.5, 36), (2, 39)], [(0, 36), (2.5, 34), (3, 35)], [(0, 36), (1.5, 39), (2, 41)], [(0, 42), (1, 41), (3, 39)], [(0, 41), (1.5, 41), (2, 44)], [(0, 43), (2.5, 41), (3, 38)], [(0, 36), (3, 43)], [(0, 42), (1, 41), (2.5, 38), (3.5, 35)]]
        walk = [[36, 39, 41, 43], [45, 43, 41, 39], [36, 38, 39, 41], [42, 43, 42, 41], [41, 44, 46, 48], [47, 46, 44, 41], [36, 39, 43, 45], [44, 43, 38, 35]]
        for k in range(8):
            for h, n in ([(i, n) for i, n in enumerate(walk[k])] if L == 4 else creep[k]): bass(m, sw(k, h) + hum(), n, .75 * b if L == 4 else .5 * b, .8 if h == 0 else .7)
            if L < 4: [m.play("clar", n + 24, sw(k, h) + hum(), .22 * b, .3, -.3, .35) for h, n in creep[k]]  # a clarinet tiptoes along with the bass
            for i in ((1, 3) if L else (3,)): click(m, sw(k, i) + hum(.003), .46)
            if L >= 1: [hat(m, sw(k, h) + hum(.003), (.1 if h % 1 else .14) * r.uniform(.8, 1.2)) for h in (0, 1, 1.5, 2, 3, 3.5)]
            if L >= 2 and k % 2 == 0: m.play("vibes", [63, 69] if k < 4 else [65, 68] if k == 4 else [63, 72], sw(k, 2.5), 1.6 * b, .2, .35, .45)
            if L >= 3 and k % 2: [m.play("bsn", n - 12, sw(k, h) + hum(), .3 * b, .34, .4, .35) for h, n in (((.5, 67), (1, 66), (1.5, 65), (2, 63)) if k % 4 == 1 else ((.5, 63), (1, 65), (1.5, 66)))]
            if L == 4: [ride(m, sw(k, h) + hum(.003), .1) for h in (0, 1, 1.5, 2, 3, 3.5)]; kick(m, sw(k, 0), .25)
            if L == 4 and k in (0, 4): y, sp = note("harmon", 75 if k == 0 else 77, 5 * b, .3); m.add((y * np.linspace(.3, 1, len(y)), sp), sw(k, 0), .14, -.1, .5)
        return m.done("studio", .9, loop=True)
    return f


SOUNDS = {"tap": (tap, -28), "slam": (slam, -19), "cape0": (capes(240, 2000, 14), -25), "cape1": (capes(300, 2300, 19), -25), "cape2": (capes(210, 1700, 11), -25), "send": (send, -19), "ask": (ask, -17), "paper": (paper, -17),
          "waffle": (waffle, -14.5), "waffleq": (waffleq, -16.5), "real": (real, -13), "cloak0": (cloaks(9), -22), "cloak1": (cloaks(13), -22), "unmask0": (unmasks(36, [48, 55, 58, 63, 67, 74]), -15), "unmask1": (unmasks(41, [53, 56, 60, 63, 67, 72]), -15), "unmask2": (unmasks(44, [44, 54, 60, 65, 70, 72]), -15),
          "mask": (mask, -23), "points": (points, -19), "over": (over, -17), "drum": (drum, -16.5), "win": (win, -12.5), **{f"pop{n}": (believe(n), -23) for n in (67, 70, 72, 75, 77, 79, 82)}}
MUSIC = {"tune": (tune, -21), **{f"bed{i}": (beds(i), -24 + .5 * i) for i in range(5)}}

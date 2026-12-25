"""What goes in the game: the calmer Caper (cool.py), the sounds it was still missing, and single notes for the music to be played with.
python3 pack.py puts all of it into index.html."""
from cool import *
from cool import SOUNDS as COOL


def press(): m = Mix(.3); thump(m, .006, .45); click(m, .006, 1., 0); block(m, .006, .5, .62); return m.done("tiny", tail=.12)  # the big buttons
def pick(): m = Mix(.3); click(m, .004, .5, 0); m.play("vibes", 79, .006, .18, .4, 0, .25); return m.done(tail=.18)  # choosing something
def nope(): m = Mix(.25); [(bongo(m, t, .5, False, True), block(m, t, .5, .6)) for t in (.006, .1)]; return m.done("tiny", tail=.08)  # you can't do that
def hop(): m = Mix(.16); click(m, .004, .9, .1); bongo(m, .004, .25, True, True); return m.done("tiny", tail=.1)  # the light hops along the ties
def hero_(): m = Mix(.5); m.add(cloth(.3, curve(.3, [(0, 0), (.08, .6), (.16, 1), (.3, 0)]), 280, 2400, 17), 0, .6); bass(m, .15, 43, .2, .7); click(m, .15, .6); return m.done(tail=.2)  # a new costume


def yes():  # the tune's first two notes, small: the winning category, or it's your turn
    m = Mix(1.); m.play("vibes", 67, .01, .14, .5, -.1, .3); m.play("vibes", [72, 76, 79], .17, .7, .42, .1, .4); band(m, [60, 64, 67], .17, .22, .24); bass(m, .17, 36, .4, .8); click(m, .17, .5); return m.done(tail=.4)


def go():  # off you go: three quick steps and a snap
    m = Mix(.8); [bass(m, .01 + i * .12, n, .1 if i < 3 else .35, .8) for i, n in enumerate((36, 39, 41, 43))]; click(m, .37, .7); m.play("vibes", [67, 72], .37, .35, .28, .2, .35); return m.done(tail=.3)


def hurry():  # 30 seconds left: two knocks on the vibes, twice
    m = Mix(1.1)
    for t in (.01, .13, .51, .63): m.play("vibes", [79, 84], t, .1, .45, 0, .3); click(m, t, .35)
    return m.done(tail=.3)


def block(m, t, g, rate=1.): m.add(hit("wood_click_ff", rate, .12), t, g, 0, .2)
def tock(): m = Mix(.14); block(m, .004, .7); return m.done("tiny", tail=.08)
def tock2(): m = Mix(.3); block(m, .004, .8, 1.12); block(m, .11, .6, 1.12); tom(m, .004, .4); bass(m, .004, 36, .2, .6); return m.done("tiny", tail=.12)  # the last three
def time(): m = Mix(.9); band(m, [48, 54, 60, 63], .01, .22, .42); timp(m, .01, 42, .6, .6); thump(m, .01, .9); crash(m, .01, .22, True); return m.done(tail=.4)  # time's up


def final():  # starts as the light flickers. .3 it comes on, .7 "Final", 1.05 "round!"
    m = Mix(2.6); click(m, .004, .9, .3); click(m, .09, .4, .3); thump(m, .3, .8); m.add(roll("Timpani3_Roll_v5_rr1_Sum", .4, .2, .6), .3, .5); ghost(m, .5, .25); ghost(m, .6, .35)
    band(m, [48, 55, 60, 63, 67], .7, .16, .5); thump(m, .7); snare(m, .7, .4)
    band(m, [44, 51, 56, 60, 66, 72, 75], 1.05, 1.1, .52, True); m.play("tuba", 32 + 12, 1.05, .5, .7); thump(m, 1.05, 1.1); timp(m, 1.05, 44, .6); snare(m, 1.05, .5, "Snare2_HitSN_v9_rr1_Mid"); crash(m, 1.05, .35)
    for i, n in enumerate((43, 41, 39, 36)): bass(m, 1.75 + i * .2, n, .16 if i < 3 else .4, .8)
    return m.done(tail=.5)


SOUNDS = {**COOL, "press": (press, -22), "pick": (pick, -25), "nope": (nope, -24), "hop": (hop, -23), "hero": (hero_, -21), "yes": (yes, -18), "go": (go, -20), "hurry": (hurry, -19), "tock": (tock, -25), "tock2": (tock2, -20), "time": (time, -15.5), "final": (final, -13)}


# ---------- single notes for the music ----------
def _clip(parts, d, lead=.012):
    """Mix a few (sound, when it speaks) together so they all speak at `lead` seconds."""
    y = np.zeros(int((d + lead) * SR))
    for (x, sp), g in parts:
        i = int(lead * SR) - sp; x = x[max(0, -i):]; i = max(0, i); n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * g
    return fade(y, .003, min(.12, d * .3))


def notes():
    """{name: (sound, seconds before it speaks)}. Loudness is as recorded, so the gains in the game's music mean the same as the ones in cool.py."""
    N = {}
    for n in range(32, 49, 3):
        a, s1 = note("bass", n, 1., .1); c, s2 = note("bass", n + 12, .9, .1); N[f"bass{n}"] = (_clip([((shelf(a, 350, 5), s1), .62), ((shelf(hp(c, 170), 500, 5), s2), .62)], 1.05), .012)
    for n in (60, 64, 68, 72, 76, 80): N[f"vibes{n}"] = (_clip([(note("vibes", n, 1.5, .3), 1)], 1.6), .012)
    for n, d in ((67, 1.2), (70, 1.2), (73, 1.2), (76, 2.7)): N[f"harmon{n}"] = (_clip([(note("harmon", n, d, .15), 1)], d + .1, .05), .05)
    for n in (56, 60, 63): y, sp = note("tbnS", n, 1.15, .15); N[f"trom{n}"] = (_clip([((lp(y, 1700), sp), 1)], 1.25, .05), .05)
    for n in (49, 54): N[f"stab{n}"] = (_clip([(note("tbn", n, .25, .08), 1)], .33, .02), .02)
    for n in (59, 62, 66): N[f"clar{n}"] = (_clip([(note("clar", n, .3, .08), 1)], .38, .02), .02)
    N["bsn53"] = (_clip([(note("bsn", 53, .3, .08), 1)], .38, .02), .02)
    def drum(f, d): m = Mix(d); f(m, .012); return fade(m.x[:int(d * SR)].mean(axis=1) / (np.cos(np.pi / 4) * 1.2), .002, d * .3)
    N["snap"] = (drum(lambda m, t: click(m, t, 1., 0), .11), .012); N["ride"] = (drum(lambda m, t: m.add(hit("susCymb1_hit_stick_mp1", 1.12, .5, .5), t, 1.), .8), .012)
    N["hat"] = (drum(lambda m, t: m.add(hit("HiHat_HitC_v3_rr1_Mid", 1.1, .07), t, 1.8), .11), .012); N["ghost"] = (drum(lambda m, t: m.add(hit("Snare2_HitSN_v5_rr1_Mid", 1.1, .16), t, 2.2), .22), .012); N["kick"] = (drum(lambda m, t: kick(m, t, 1.), .3), .012); N["block"] = (drum(lambda m, t: block(m, t, 1.), .12), .012)
    return N

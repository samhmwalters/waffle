"""python3 fetch.py   downloads the real notes that build.py plays (about 116MB, into make/notes, which git ignores).
They come from two free libraries, both CC0 (free for any use, no credit needed): github.com/sgossner/VSCO-2-CE and github.com/sgossner/VCSL.
Only the first few seconds of each recording are fetched. The list is in notes.json."""
import json, os, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("WAFFLE_NOTES", HERE + "/notes")
LONG = {"cresc": 2_100_000, "Roll_v5": 1_600_000, "gong_f": 1_800_000, "crash1_ff2": 1_500_000, "hit_fff1": 1_300_000, "rollSN": 1_300_000}
def get(x):
    lib, path = x; out = f"{OUT}/{lib}__{path.rsplit('/', 1)[1]}"; cap = next((v for k, v in LONG.items() if k in path), 900_000)
    if os.path.exists(out): return 0
    q = urllib.request.Request(f"https://raw.githubusercontent.com/sgossner/{lib}/master/" + urllib.parse.quote(path), headers={"Range": f"bytes=0-{cap - 1}", "User-Agent": "curl/8"})
    b = urllib.request.urlopen(q, timeout=60).read()[:cap]; open(out, "wb").write(b); return len(b)
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); want = [(l, p) for l, ps in json.load(open(HERE + "/notes.json")).items() for p in ps]
    with ThreadPoolExecutor(8) as ex: got = list(ex.map(get, want))
    print(len(want), "notes,", round(sum(got) / 1e6), "MB downloaded")

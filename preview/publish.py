"""Puts index.html on Netlify. Only ever sends that one file.

python3 preview/publish.py          a free draft link, to try on real phones. The live game doesn't change.
python3 preview/publish.py --live   the live game (15 of the month's 300 credits)
"""
import json, shutil, subprocess, sys, tempfile, urllib.request
from pathlib import Path

SITE = "0b48121d-378e-440f-a809-e69cf1d06782"  # timetowaffle on Netlify (an id, not a password)
GAME = Path(__file__).resolve().parent.parent / "index.html"
live = "--live" in sys.argv[1:]

if set(sys.argv[1:]) - {"--live"}:
    sys.exit(__doc__)
if live and subprocess.run(["git", "status", "--porcelain", "index.html"], cwd=GAME.parent, capture_output=True, text=True).stdout.strip():
    sys.exit("index.html has changes that aren't committed. Commit them first, so what's live is always saved in git.")

with tempfile.TemporaryDirectory() as box:  # an empty folder with just the game in it
    (Path(box) / "site").mkdir()
    shutil.copy(GAME, Path(box) / "site" / "index.html")
    cmd = ["netlify", "deploy", "--no-build", "--dir", "site", "--site", SITE, "--json"] + (["--prod"] if live else [])
    out = subprocess.run(cmd, cwd=box, capture_output=True, text=True)
if out.returncode:
    sys.exit(f"Netlify said no:\n{out.stderr or out.stdout}")

done = json.loads(out.stdout)
url = "https://timetowaffle.netlify.app" if live else done["deploy_url"]

# Fetch it back and make sure it's the same game (Netlify adds a comment near the top, so compare from the first <style> on)
page = urllib.request.urlopen(urllib.request.Request(url, headers={"Cache-Control": "no-cache"})).read()
game = GAME.read_bytes()
same = game[game.index(b"<style"):game.rindex(b"</body>")] in page
print(("LIVE: " if live else "DRAFT: ") + url)
print("Checked: it's the same as index.html" if same else "WARNING: what came back doesn't match index.html. Have a look before telling anyone")

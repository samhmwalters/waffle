"""Waffle's live preview. Run `python3 preview/serve.py`, then open http://localhost:4173

/            the preview: phone, laptop and TV in one pretend room (never touches Firebase)
/index.html  the real game, on the REAL Firebase database
"""
import json
import os
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("PORT", 4173))
WATCH = {"game": ROOT / "index.html", "preview": ROOT / "preview" / "index.html"}


def stamps():
    out = {}
    for name, path in WATCH.items():
        try:
            out[name] = str(path.stat().st_mtime_ns)
        except FileNotFoundError:  # mid-save
            out[name] = "0"
    return out


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path, _, query = self.path.partition("?")
        if path == "/__changes":
            return self.changes(query)
        if path == "/":
            self.path = "/preview/index.html"
        super().do_GET()

    def changes(self, seen):
        """Waits until a file changes (or 20 seconds), then says what the files look like now."""
        end = time.time() + 20
        now = stamps()
        while seen and "{game}-{preview}".format(**now) == seen and time.time() < end:
            time.sleep(0.2)
            now = stamps()
        body = json.dumps(now).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128  # Python's default is 5, which drops files when several screens load at once

    def handle_error(self, request, client_address):
        pass  # a closed tab isn't worth a traceback


if __name__ == "__main__":
    print(f"Waffle preview: http://localhost:{PORT}", flush=True)
    try:
        Server(("127.0.0.1", PORT), partial(Handler, directory=str(ROOT))).serve_forever()
    except KeyboardInterrupt:
        pass

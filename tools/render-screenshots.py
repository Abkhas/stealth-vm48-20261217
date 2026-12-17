#!/usr/bin/env python3
"""Render the four screenshots from the real game, headless.
Four moments in the same inhabited bakery: the lamp-light dash
decision, wary-ghost recovery, lamps swinging east on forecast,
and the unseen S finish at the door."""
import functools
import http.server
import pathlib
import subprocess
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = [
    ("1-the-first-loaf-bakery.jpg", "1"),
    ("2-wary-ghost-recovery.jpg", "2"),
    ("3-lamps-swing-east.jpg", "3"),
    ("4-unseen-at-dawn.jpg", "4"),
]

def find_chromium():
    cache = pathlib.Path.home() / ".cache" / "ms-playwright"
    hits = sorted(cache.glob("chromium_headless_shell-*/chrome-linux/headless_shell"))
    hits += sorted(cache.glob("chromium-*/chrome-linux/chrome"))
    if not hits:
        sys.exit("no playwright chromium found")
    return str(hits[-1])

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
port = server.server_address[1]

for name, shot in SHOTS:
    url = f"http://127.0.0.1:{port}/game/index.html?shot={shot}"
    subprocess.run(
        [find_chromium(), "--headless", "--disable-gpu", "--no-sandbox",
         "--window-size=1024,640", "--hide-scrollbars",
         "--virtual-time-budget=1500",
         f"--screenshot={ROOT / 'screenshots' / name}", url],
        check=True, capture_output=True)
    from PIL import Image
    path = ROOT / "screenshots" / name
    image = Image.open(path).convert("RGB")
    if image.size != (1024, 640):
        image = image.resize((1024, 640), Image.LANCZOS)
    image.save(path, quality=88)
    print(name, image.size, path.stat().st_size)

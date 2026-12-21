"""Serve a Jekyll build locally, supporting direct chapter jumps in the films."""
import argparse
import re
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

parser = argparse.ArgumentParser()
parser.add_argument("--site", type=Path, default=Path(__file__).resolve().parents[1] / "_site")
parser.add_argument("--port", type=int, default=4173)
args = parser.parse_args()
if not (args.site / "en/index.html").is_file():
    parser.error("Run a Jekyll build before previewing the bilingual site.")

class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *params):
        super().__init__(*params, directory=str(args.site))

    def do_GET(self):
        path = Path(self.translate_path(self.path))
        match = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", ""))
        if not match or path.suffix != ".mp4" or not path.is_file():
            return super().do_GET()
        size = path.stat().st_size
        start = int(match[1])
        end = min(int(match[2] or size), size - 1)
        if start > end:
            return self.send_error(416)
        self.send_response(206)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        remaining = end - start + 1
        self.send_header("Content-Length", str(remaining))
        self.end_headers()
        with path.open("rb") as stream:
            stream.seek(start)
            while remaining:
                block = stream.read(min(remaining, 65536))
                if not block:
                    break
                self.wfile.write(block)
                remaining -= len(block)

ThreadingHTTPServer(("127.0.0.1", args.port), Preview).serve_forever()

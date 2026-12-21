"""Render current home scene over the local Jekyll build for preview."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import re

root = Path(__file__).resolve().parents[1]
def read(path):
    return (root / path).read_text(encoding="utf8")

def expand(text):
    return re.sub(r"{% include (paper/[^ ]+) %}", lambda m: expand(read("_includes/"+m[1])), text)

class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(root / "_site"))

    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/","/index.html"):
            page = read("_site/index.html")
            header = expand(read("index.html").split('<header class="notebook">')[1].split('<dialog class="letter-desk"')[0])
            page = page[:page.index('<header class="notebook">')] + '<header class="notebook">' + header + page[page.index('<dialog class="letter-desk"'):]
            if '/assets/harbor.js' not in page:
                page = page.replace("</head>",'<link rel="stylesheet" href="/assets/harbor.css"><script defer src="/assets/harbor.js"></script></head>')
            data = page.encode()
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.send_header("Content-Length",str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            if re.fullmatch(r"/assets/[\w.-]+",path) and path not in ("/assets/.", "/assets/.."):
                self.directory = str(root)
            super().do_GET()

ThreadingHTTPServer(("127.0.0.1",4173),Preview).serve_forever()

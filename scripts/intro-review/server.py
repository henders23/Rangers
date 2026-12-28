"""Private workspace review alongside the unchanged built game."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from threading import Lock
import json, os, subprocess

base = Path(__file__).resolve().parent
root = base.parents[1]
data = Path(os.environ.get('REVIEW_NOTES', root.parent / 'Kestrel-intro-comments.json'))
lock = Lock()
script = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--input-type=module', '-e',
    "import {yardIntro} from './src/yardIntro.ts';console.log(JSON.stringify(yardIntro))"], cwd=root))
panels = {beat.get('picture') or beat['illustration']:beat for beat in script}
files = {'/review/':base/'index.html','/review':base/'index.html'}
for key in panels:
    files['/review/'+key+'.jpg'] = base/'frames'/(key+'.jpg')
for family in ['anton','barlow']:
    files['/review/'+family+'.woff2'] = next((root/'dist/assets').glob(family+'-latin-400-normal-*.woff2'))

def notes():
    return json.loads(data.read_text()) if data.exists() else {}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(root/'dist'))

    def translate_path(self, path):
        item = files.get(urlsplit(path).path)
        return str(item) if item else super().translate_path(path)

    def reply(self, obj, status=200):
        payload = json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if urlsplit(self.path).path == '/review/notes':
            return self.reply(dict(panels=panels,notes=notes()))
        super().do_GET()

    def do_POST(self):
        if self.path != '/review/notes' or self.headers.get('X-Kestrel-Review') != '1':
            return self.send_error(403)
        try:
            n = int(self.headers.get('Content-Length','0'))
            if not 0 < n <= 250000:
                return self.send_error(413)
            update = json.loads(self.rfile.read(n))
            key, text = update['key'],update['text']
            if key not in panels or not isinstance(text,str) or len(text)>30000:
                return self.send_error(400)
            with lock:
                all_notes = notes()
                current = all_notes.get(key,dict(version=0,text=''))
                if current['version'] != update['version'] and current['text'] != text:
                    return self.reply(current,409)
                entry = dict(version=current['version']+1,text=text)
                all_notes[key] = entry
                tmp = data.with_suffix('.tmp')
                tmp.write_text(json.dumps(all_notes,ensure_ascii=False,indent=2))
                tmp.replace(data)
            self.reply(entry)
        except (ValueError, KeyError, TypeError):
            self.send_error(400)

if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT','3000'))),Handler).serve_forever()

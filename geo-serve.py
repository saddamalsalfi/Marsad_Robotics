"""Launch Marsad on loopback; optional bounded, read-only OSM area fetch for this UI."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit, parse_qs, urlencode
from urllib.request import Request, urlopen
from pathlib import Path
import json, math, sys, webbrowser, threading
from functools import partial
ROOT = Path(__file__).resolve().parent
LIMIT = 12 * 1024 * 1024
class Handler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(403)
    def do_GET(self):
        u=urlsplit(self.path)
        if u.path!='/region-osm': return super().do_GET()
        try:
            # Reject cross-site requests. Upstream host/path never come from the client.
            if self.headers.get('Sec-Fetch-Site','none') not in ('same-origin','none'): return self.send_error(403)
            keys=parse_qs(u.query,strict_parsing=True); assert set(keys)=={'lat','lng','r'} and all(len(v)==1 for v in keys.values())
            lat,lon,r=(float(keys[k][0]) for k in ('lat','lng','r'))
            if not all(math.isfinite(x) for x in (lat,lon,r)) or abs(lat)>80 or abs(lon)>179.98 or not 120<=r<=350:raise ValueError()
        except (AssertionError,KeyError,ValueError): return self.send_error(400)
        dy=r/111319.49079327358;dx=dy/math.cos(math.radians(lat))
        box=','.join(f'{x:.7f}' for x in (lon-dx,lat-dy,lon+dx,lat+dy))
        try:
            req=Request('https://api.openstreetmap.org/api/0.6/map.json?'+urlencode({'bbox':box}),headers={'User-Agent':'Marsad-Simulation/1.0 (user-selected local area)'})
            with urlopen(req,timeout=18) as response:data=response.read(LIMIT+1)
            if len(data)>LIMIT:return self.send_error(413)
            parsed=json.loads(data);assert isinstance(parsed.get('elements'),list)
        except Exception:return self.send_error(502,'Map service unavailable')
        self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers()
        try:self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):pass
def main():
    port=int(sys.argv[1]) if len(sys.argv)>1 else 8765
    with ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(ROOT))) as server:
        url=f'http://127.0.0.1:{server.server_port}/geo.html?local=1'
        print('MARSAD | '+url+' | Ctrl+C to stop',flush=True)
        if '--no-browser' not in sys.argv:threading.Timer(.25,lambda:webbrowser.open(url)).start()
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':main()


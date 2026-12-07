"""Run isolated helper/startup checks without OSM or Google credentials."""
import subprocess
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def main():
    proc = subprocess.Popen(
        [sys.executable, "-u", str(ROOT / "geo-serve.py"), "0", "--no-browser"],
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
    )
    try:
        url = proc.stdout.readline().split(" | ")[1]
        origin = url.split("/geo.html")[0]
        for path, expected in [("/index.html", 200), ("/geo.html?local=1", 200),
                               ("/fleet.html", 200), ("/classic.html", 200),
                               ("/region-osm?lat=invalid&lng=0&r=150", 400),
                               ("/vendor/", 403), ("/missing-entry.html", 404)]:
            try:
                with urlopen(Request(origin + path), timeout=5) as response:
                    code = response.status
                    if code == 200:
                        assert b"<!doctype html" in response.read().lower()
            except HTTPError as error:
                code = error.code
            assert code == expected, (path, code)
        print("PASS: four HTTP entries, invalid region (400), directory denial (403), missing page (404)")
    finally:
        proc.terminate()
        proc.wait(timeout=10)


if __name__ == "__main__":
    main()

# Local HTTP service and configuration

Normal file-based operation needs no server. The [helper](../geo-serve.py) serves this directory at **127.0.0.1** and optionally fetches one small OSM bounding box. It is a desktop development helper, not a public API gateway. No database, login, write API or .env reader. Use regular Python, not `python -O`: the existing implementation uses assertions in validation.

```sh
python geo-serve.py 8765 --no-browser
```

The first argument is a port (default 8765); use 0 for an OS-assigned port. With no `--no-browser` the helper opens the geographic page. Open `/index.html` for the station selector or `/geo.html?local=1` for the helper-backed geographic page.

### GET /region-osm

| Query parameter | Unit | Accepted range |
|---|---|---|
| `lat` | decimal degrees | −80 to 80 |
| `lng` | decimal degrees | −179.98 to 179.98 |
| `r` | metres, half the side of a square; not the side length | 120 to 350 |

Supply each exactly once, no additional keys; values must be finite. Example opt-in online request from the same origin: `/region-osm?lat=12.7807&lng=45.0337&r=150`. No API credential for this endpoint. Coordinates become a bounding box sent to the fixed OSM map endpoint. On success: **200**, `application/json`, `Cache-Control: no-store`; raw OSM object with an `elements` array (including nodes/ways when available). No guarantee that the area contains routable streets.

| Status | Meaning / next action |
|---|---|
| 400 | Invalid query; check names, ranges and duplicated parameters. |
| 403 | Cross-site fetch metadata rejected or directory listing refused. Open the helper’s own page. |
| 413 | Upstream data exceed the 12 MiB cap; reduce the extent. |
| 502 | Upstream request timed out or returned unusable data. Retry later or use an offline sample. |
| 404 | Static file not present; keep the distribution together. |

### Optional services and local state

Google Maps JavaScript API loads only when connected; the browser key goes to Google. Configure referrer and API restrictions in the provider account, and enable billing if required. The key is not a server secret and is not written to a project config. Searches and imagery requests are external; Google coverage and OSM routability are independent. OSM coordinates are sent on custom-region requests. The application stores UI preferences (such as language) in the browser. The HTTP helper may log request paths including coordinates to its console. Do not post unredacted logs, keys, addresses or private locations. [Setup and map options](guides/GEO-AR.md) · [Security](../SECURITY.md).

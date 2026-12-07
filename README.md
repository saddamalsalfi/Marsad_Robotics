[العربية](README-AR.md) · **English**

# Marsad | Robot Control & Object Tracking Simulator

Choose a street in Aden, send a simulated robot to a destination, and watch a pedestrian cross from the robot’s camera while the route stays visible on the map. Marsad is a browser-based laboratory for a specific question: **what did the robot observe, what does it expect next, and why did it stop or change course?**

![Paused geographic mission in Aden: street plan with an onboard camera inset and a tracked pedestrian](reports/geo-watch-lens.png)

## Start here

1. Extract the **whole directory**. Open [index.html](index.html) in a WebGL-capable desktop browser. This is a static application: no build, account, database, model download or package installation.
2. Select **English → Choose a geographic area → Aden / Crater** and confirm the area. Select the suggested route or click the start and destination. In Perception choose a pedestrian and enter seed `12`.
3. Start the mission. In the camera menu switch between the lens, chase, rear, side and front views. Pause to compare the same instant. Watch the speed, measured track, forecast and decision log. Both bundled maps work offline.

For a custom region or optional Google basemap, run the following from the repository root, then open **http://127.0.0.1:8765/geo.html?local=1**. Stop with Ctrl+C. Windows also has [OPEN-GEO.cmd](OPEN-GEO.cmd).

```sh
python geo-serve.py 8765 --no-browser
```

## Four places to work

| Entry | What to try | What is actually simulated |
|---|---|---|
| [Control station](index.html) | Choose the local yard; inspect a detection, dispatch a destination, or take the controls. | Synthetic traffic, weather, sensor faults, measured cuboids, automatic braking and manual handover. |
| [Geographic field](geo.html) | Compare a temporary barrier on the suggested routes in Aden and Paris. | OSM road graph and building footprints, forward scan, yielding and rerouting. Google Maps is an optional background; the robot’s view is **rendered**, not Street View or live traffic. |
| [Platform lab](fleet.html) | Enable a soil probe and compare a moving reading with a sample taken at a station. | Factory/environmental, farm, aerial and underwater missions with a shared 64-instrument catalogue. Platform and sampling conditions determine which readings are available. |
| [Classic prediction lab](classic.html) | Freeze a prediction at a junction and advance two seconds. | Synchronized synthetic RGB-D and odometry; compare constant velocity with up to three motion hypotheses at 0.5, 1 and 2 seconds. |

## Architecture and repository map

```mermaid
flowchart LR
    W[Classic synthetic world] --> S[RGB-D and odometry]
    S --> T[Association and motion history]
    T --> F[Ranked path candidates]
    W --> E[Delayed evaluator]
    F --> E
    G[Geographic road and building data] --> R[Route planner]
    G --> H[Simulated range returns]
    H --> C[Track and obstacle controller]
    R --> C
    C --> V[Vehicle pose, map and cameras]
```

The two pipelines are distinct: classic predictions do not get future truth; geographic tracking uses simulated semantic range returns, not an image recognition service. See [architecture, data and evaluation](docs/ARCHITECTURE.md).

```text
./                  Browser entry points, JS/CSS, geo-samples.js, loopback helper
vendor/             Bundled Three.js r160 and its license
data/               Bilingual sensor catalogue reference
docs/               Architecture, local API, handover and operator guides
tests/              Numerical, browser, integration and entry-point checks
scripts/            Test runner, benchmark and report builder
reports/            Supplied screenshots, benchmark JSON and reference results
artifacts/          New run outputs (generated; ignored)
.github/workflows/  CI definition for offline numerical and structure checks
```

## Requirements, configuration and testing

JavaScript, HTML and CSS run locally; 3D uses Three.js/WebGL and the classic viewer uses Canvas. Use a browser with graphics acceleration for interactive 3D. No minimum GPU or RAM has been established. The optional server needs standard-library Python 3. Tests use Node 22+ (validated on 22.20.0); rendered tests use Edge/Chromium on Windows. Set `CHROME_BIN` for another Chromium executable; the external OSM test accepts `PYTHON`. No mandatory environment variables. Google credentials are entered in the UI, not a file. See [API, parameters, privacy and failure modes](docs/LOCAL-API.md).

```sh
node scripts/test.cjs core
node scripts/test.cjs browser
node scripts/benchmark.js
node scripts/report.js
```

Browser checks launch headless Chromium. The benchmark/report pair writes to `artifacts/`; `reports/` is the reference, not a last-run cache. [Validation record](docs/VALIDATION.md) · [Contributing and optional tests](CONTRIBUTING.md).

## Measured performance and limits

In the **classic** held-out benchmark (36 runs, 3,276 frames), the top-ranked method had **0.355 m** two-second FDE vs **0.402 m** at constant velocity; the hindsight-best candidate had **0.296 m**. Macro F1 was **0.642** vs **0.540**. Four ID switches occurred at crossings. Historical CPU processing p95 was **1.4582 ms**, excluding rendering and image generation. These are not accuracy or latency claims for the geographic camera or a physical robot. [Per-scene metrics, hardware and methodology](reports/RESULTS.md).

**If the scene is blank:** unpack all files together and check WebGL support. **If online maps fail:** use the bundled street plan; check the key’s origin restrictions for Google, or the upstream response for OSM. A disconnected road graph need not yield a valid route. [Geographic walkthrough](docs/guides/GEO-CAMERAS-AR.md) · [Station operator guide](docs/guides/GUIDE-EN.md).

## Developer, course and citation

**[Saddam Al-Slfi](https://orcid.org/0000-0002-4006-0193)¹²** — Project developer and corresponding author.
Email: [saddamalsalfi@qau.edu.ye](mailto:saddamalsalfi@qau.edu.ye) · ORCID: [0000-0002-4006-0193](https://orcid.org/0000-0002-4006-0193)

1. Master's Student in Computer Science and Artificial Intelligence, Faculty of Computer and Information Technology, Sana'a University, Sana'a, Yemen.
2. Computer and Information Technology Development Unit, Queen Arwa University, Sana'a, Yemen.

This project was submitted for the **Robotics and Perception** course under the supervision of **[Dr. Marwa Al-Hadi](https://orcid.org/0009-0000-4839-2523)**, Course Instructor (Robotics and Perception) and Research Supervisor, Faculty of Computer and Information Technology, Sana'a University, Sana'a, Yemen.

**Cite the software:** Al-Slfi, S. (2026). *Marsad Robotics: Robot Control and Object Tracking Simulator* (Version 0.1.1) [Computer software]. [GitHub release](https://github.com/saddamalsalfi/Marsad_Robotics/releases/tag/v0.1.1). Archived version (Zenodo DOI): [10.5281/zenodo.24955903](https://doi.org/10.5281/zenodo.24955903). All versions: [10.5281/zenodo.24955902](https://doi.org/10.5281/zenodo.24955902). Machine-readable citation: [CITATION.cff](CITATION.cff).

## Status, rights and next steps

Current release: **[v0.1.1](https://github.com/saddamalsalfi/Marsad_Robotics/releases/tag/v0.1.1)**. This patch packages the academic citation and licensing information. The repository version is recorded in [VERSION](VERSION). Code owned by Saddam Al-Slfi is licensed under the [MIT License](LICENSE). Third-party libraries, map data and other materials are not relicensed; see [licensing scope and notices](docs/RIGHTS.md). Proposed, not implemented: reduce crossing ID switches; add routine browser coverage to hosted CI. [Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Repository review](docs/HANDOVER.md).

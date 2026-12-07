# MARSAD — Robot Navigation and Object Tracking Simulator · Operator guide

> Run commands from the repository root. Supplied results: `reports/`; newly generated files: `artifacts/`.


On launch choose the geographic field or the original local simulator. Geographic mode opens geo.html: select a real area, confirm the data load, pick road endpoints or request a route suggestion, then explicitly start. Aden and Paris work offline. OPEN-GEO.cmd starts a loopback Python 3 server for live OSM imports. Google Maps / Street View is optional and requires your own authorized browser key; place search additionally requires Geocoding API. See GEO-DATA.md for data sourcing and model limits.

**Manual drive deck:** Select Take control in the station or platform lab. Hold arrows/WASD (or the touch pad), E/Q for vertical movement on aerial/subsea craft. Release to stop. Space brakes; the red stop latches until explicitly reset. Fold the deck to inspect sensors. Return to autonomy resumes the mission from the current pose. All commands stay inside the local simulator.

**New: Robot platforms.** Choose Robot platforms in the control station, or open fleet.html. Select Industrial, Precision Farm, Aerial or Subsea; filter the bilingual catalog, enable channels and compare decisions with/without measurements. Sensors may be fitted but have no return. Each three-station mission records valid payload samples with timestamps. The four missions and WebGL tests are reproducible with node tests/fleet-test.js and node tests/fleet-browser-test.js. Models are educational, not hardware calibration or full fluid/flight physics.

## Random field experiments
Start in Random field exercise and dispatch a destination as usual. Open **Field lab** for mixed, cargo, blind crossings, traffic incidents, roadworks, or a low-load experiment, at three event densities. Keep the panel open beside the view or close it while driving. Legacy scripted reference scenes remain selectable.
- Field hazards: crossing forklift, low rolling dolly, pedestrians emerging behind a van, braking/rear-end incident, moving barrier, stop-and-go courier AMR, and local mist affecting optical visibility and packet return rates. No schedule or actor IDs reach the controller. Physics uses simplified footprints, not full crash or weather dynamics. Color tags on selected assets support visual classification; raw depth can slow the robot without classifying an obstacle.
- A new run uses a fresh random seed. Same seed + same robot trajectory reproduces generation. Replay recorded events instead to hold realized hazard locations, timing and trajectories fixed if the robot takes a different route. Only already-started events are replayed, then generation ends. Restore the same weather, mission and sensor switches for a controlled comparison. Export JSON downloads the current run data, not a video.
- Try normal density, low-load profile, seed 21, dry weather, standard patrol and all sensors on. Advance 10 s; compare depth and horizontal scan, then replay with depth disabled. The memory label is a recently observed low obstacle advanced by odometry, not a fresh depth return. Losing laser coverage still triggers a precautionary stop. The operator event ledger is separate from measured response and robot-contact counters.
- Run node tests/field-test.js for the 12-seed campaign and depth fixture, node tests/field-browser-test.js for the rendered Edge/WebGL flow. Use ?paused=1&seed=21&profile=low for the paused reproducible example.


Open **index.html** in a WebGL-capable browser (unzip the entire folder first). Choose **English** from the selector in the header. You can change language during a run or while paused: time, selected track, pinned forecast, scene and camera are preserved. The preference is stored locally in that browser.

## Inspect a detection
1. Choose **Robot lens** and **Pedestrian & motorcycle crossing**.
2. Coloured wireframes marked **3D** show estimated metric cuboids, not just rectangles in the image. The fixed onboard thumbnail uses the same detections. Far edges are dashed.
3. Select **Inspect forecast**, choose a track, and inspect the estimated length, width and height in metres. Pin a forecast and advance two seconds to compare it with the recorded motion.
4. Open **Sensors**, turn **DEPTH** off, and step forward. Colour detections continue with dashed **2D** outlines but no new metric dimensions. Restore the channel to resume 3D bounds. Disabling RGB removes the optical detections altogether.

**What is measured?** The estimator back-projects registered depth samples connected to the detected colour patch. It fits a gravity-aligned box to those points, aligning its horizontal axes to reliable track velocity or the observed footprint. Hidden thickness is completed using compact class-size priors: it is an estimate, not a measurement of the invisible rear face. Simulator actor meshes and dimensions are not inputs.

## Controls
- Switch between lens, chase, side, front, rear, overhead and free orbit. Drag and scroll in free orbit.
- Use the scene menu for crossings, queuing traffic, a staged incident or a service lane. Rain and storms affect visibility, depth availability, scan range and speed.
- Use the six channel switches or fault presets in **Sensors**. The panel reports actual sample counters and measured processing time. Its **−** button collapses it.
- Use **Full screen** to enter/leave native full screen. On small screens, scroll the settings strip horizontally and use **Map** to open the side instruments.

## Verification
With Node 22 or later: `node tests/volume-test.js`, `node tests/volume-browser-test.js`, and `node tests/tower-browser-test.js`. Browser tests use local Edge/Chromium; set CHROME_BIN for a non-default installation. See reports/depth-en.png and reports/depth-ar.png for real rendered views.


## Select and dispatch a destination
Open **Dispatch map**, click a road or enter east/north coordinates in metres, and inspect the dashed preview. You can also choose a landmark, zoom, pan, or centre the map on the robot. Off-road picks show a separate proposed road point and the offset: confirm that point explicitly. **Dispatch robot to point** starts from the current pose; **Cancel mission & stop** halts the robot. A new dispatch replaces the destination without resetting the clock.

The expanded 3D road network has 36 intersections, 57 links and 1,650.8 m of centreline. Virtual start/goal nodes support mid-link destinations. Persistent LiDAR occupancy records a local blockage, not a simulator-supplied road-closure label. The controller can yield, brake, detour, wait for a feasible route, and resume after sensor recovery. The dispatch journal shows these decisions. The arrival tolerance is 0.31 m. The green line is active, amber dashes are the preview. External-camera mission graphics are not rendered into the robot's optical sensor.

Map + synchronized robot cameras: open geo.html, confirm an area, pick a route, select a camera above the map and start. In Perception select a crossing, a temporary barrier, fog or a LiDAR fault; use seed 12 for the sample missions. [Arabic walkthrough](GEO-CAMERAS-AR.md).

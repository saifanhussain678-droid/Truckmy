# FAIZAN TRUCK — European Trucking Prototype

A playable **browser-based 3D prototype** inspired by European trucking games. This is original procedural art and UI, **not an exact reproduction** of Truckers of Europe 3 or a full-scale simulator. An older India prototype was saved on a separate browser storage key; this European version uses `faizan-europe-save` and does not overwrite it.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the URL shown by Vite. `npm run build` builds the web app, `npm run preview` serves the production build, and `npm test` runs the simulation unit tests. The Android app locks to landscape; on mobile browsers, rotate the phone for the intended layout (a portrait fallback is available). On the home screen, **Download Project** downloads source code, not an APK. The existing Android APK in `downloads` predates this European version and must be rebuilt to include these changes.

## How to play

1. Select **Start your journey**, choose European origin and destination and cargo, then **Start Delivery**. The map is schematic: a marker represents a city, distances and routes are approximate and not real navigation. Jobs are time-compressed.
2. Press **Start Engine** (or E) and hold **GAS** / W to accelerate; **BRAKE** / S slows down. Stop before switching **GEAR D/R**, then use gas to reverse. The driving controls float over the road without a large background panel. Touch steering wheel, arrows, slider, keyboard A/D and device tilt are supported. For tilt, select Device tilt, then tap Enable Tilt and grant sensor permission on a supported device; hold it comfortably for calibration. If sensors are unavailable, switch back to wheel or arrows. Press the horn button or H, and use C or the camera button to switch chase, hood, approximate cabin and orbit views. In orbit view drag the open driving scene to look around. Turn indicators are HUD indicators only. Refueling and repairing are not yet implemented.
3. Under **Settings → Graphics & world**, choose clear, rain, fog or automatically cycling weather, and day, night or a time-compressed day/night cycle. The prototype starts with day and automatic weather; the latter begins clear and transitions over a two-minute loop. Automatic headlights illuminate the road at night. Adjust graphics quality, traffic density and brightness. A 3K target resolution is optional; actual resolution is constrained by browser/GPU limits and can be slow on mobile. Settings apply on the next delivery. Further options cover sound volumes, steering sensitivity, camera FOV, units, collision assist and control placement.
4. Open **Driving Tools** for the parking brake, a five-step retarder, adjustable cruise control, visual cabin wipers and a prototype rest button. Cruise cancels when braking; rest restores energy only while stopped and does not require a real rest area. Cargo weight changes the simplified acceleration/braking response. Energy and fuel reset for each new delivery. Complete the delivery for simulated euro and XP rewards, or leave without payout. Profile, progress and settings save locally in this browser. The two other catalog trucks cannot be bought or driven yet; paint applies to the prototype truck.

## Prototype limitations

The truck, highway, roadside, camera and physics are lightweight procedural approximations, not real-world vehicle simulation. Rain, fog, time of day and headlights are visual approximations. Reverse does not include articulated trailers. The cabin uses an illustrated dashboard and moving steering-wheel overlay on the live 3D road, rather than a modeled 3D interior. Dial readings are approximate; orbit is also approximate. There are no working mirrors or step-out mode, coupling, suspension simulation, real maps, tolls, gas stations, driver fatigue, real road network, multiplayer, email account, cloud sync or ray tracing. Horn and engine sounds are synthesized and not licensed vehicle recordings. There is no guarantee of 3K, 4K or 60 FPS on mobile. The wipers are animated visual overlays, the RPM is estimated, parking brake/retarder/cruise and weight are simplified, and the fatigue meter has no warnings or gameplay penalties. Other players cannot join or create rooms in this prototype.

## Architecture

- `src/main.jsx`: menu, route/job selection, settings, local career, driving HUD and input.
- `src/highway.js`: procedural Three.js environment, truck, traffic, weather, lighting and scene updates.
- `src/simulation.js`: testable simplified momentum, cargo mass, brake lag, cruise, retarder, fuel and fatigue simulation.
- `tests/simulation.test.js`: unit tests for the driving simulation.
- `src/truckAudio.js`: gesture-activated engine, horn, brake and collision audio; cleaned up on exit.
- `src/style.css`: responsive UI.
- `public/europe-truck.png`: generated promotional concept art, not a 3D model.
- `android/`: Capacitor wrapper for an Android debug build; `unity-starter/` is an older, separate India-oriented Unity scaffolding and does not implement this European browser game.

## Production plan

1. Replace procedural placeholders with licensed/original European truck and trailer assets, validated vehicle physics, articulated joints, authored cabins, camera systems, roads, signage, traffic and location data. Implement realistic reverse, service stops, tolls, damage and refueling.
2. Move simulation to a suitable mobile game engine or expand the existing renderer. Profile per device, set graphics tiers, reduce draw calls and stream map regions. Do not promise universal 4K/60 FPS.
3. Separate simulation, authoritative jobs/economy, saves and networking into modules. Validate payout and inventory server-side and test physics deterministically where possible.
4. For room-based multiplayer, design an authenticated lobby service (create/join/leave, capacity, discovery and reconnect) and a dedicated authoritative simulation server per room with snapshots/interpolation, anti-cheat and rate limits. Add persistent profiles only after authentication, privacy, security and save-conflict handling are designed. None of these services is running here.
5. Add automated input, gameplay, performance, device, accessibility and network tests; obtain content licences and build signed store releases.

## Android build

With Node 22, JDK 21, Android Studio and Android SDK 36 installed:

```sh
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. This is a development build, not a signed store release, and needs physical-device testing.

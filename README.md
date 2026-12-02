# FAIZAN TRUCK — Truck Simulator India

A playable browser prototype and starter architecture for an Indian truck simulator. The original request describes a commercial-scale game; this repository is a deliberately scoped vertical slice, **not** a finished 4K/ray-traced simulator. It has a branded home screen, schematic route planner covering Indian states and union territories, garage paint selection, settings, local guest profile and a small Three.js driving scene with a procedural decorated truck, traffic, roadside dhabas, signs and hills.

## Run

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the URL shown in the terminal. `npm run build` makes a production web build; `npm run preview` serves it. The source download on the home page is a ZIP of the project, not an Android APK or native installer.

## Play

1. The home driver hub shows local progress and shortcuts to jobs, garage, profile, controls, settings and account information. Select **Start your journey**. Choose origin, destination and cargo; estimates are illustrative and the map is schematic, not a navigable geographic map.
2. Start delivery. Start the engine with the on-screen START ENGINE button or E. Use W/Up to accelerate, S/Down to brake, A/D or arrow keys to steer, C to switch camera, and H or the horn button for the horn. Choose steering wheel, arrow buttons, steering slider or wheel plus arrows in the home screen controls guide or Settings → Controls. You can also switch modes from the in-drive control panel; choices save on this device. Drag the wheel or slider and release to center, or hold the arrow buttons. On-screen pedals support mouse and touch. Keyboard steering remains available in every mode. Drive until progress reaches 100%; distances are time-compressed. Avoid the traffic. Exit abandons the delivery.
3. Delivery payout, XP, distance, paint, name and settings save in browser `localStorage`. Reset via Driver Profile. Clearing browser data clears this save.

## Settings

The settings screen offers graphics quality (render resolution and antialiasing), brightness, daytime haze, traffic and density; wheel/arrow/slider steering, sensitivity, inversion, pedal-panel side and speed units; master/engine/horn/effects volume; chase or hood camera, field of view and chase distance; and collision assist. Settings apply on the next delivery and save locally. Reset Settings restores only preferences; it does not erase career progress. Audio is synthesized, not recorded; features such as traffic rules, weather cycles and fuel stations are not implemented.

The other two garage vehicles are visual catalog entries; the drivable prototype uses one procedural truck. The audio slider controls synthesized engine start, idle, acceleration, horn, braking and collision sounds. These are procedural approximations, not real truck recordings. Audio requires a user gesture; pause mutes it, and exit releases it. Camera supports chase and hood. Driving takes place in daytime; the daytime haze setting controls distance fog. Map markers are illustrative and not state boundaries. The garage artwork is an AI-generated concept image, and the drive scene uses an original procedural 3D truck inspired by that image, not the image itself as a 3D asset. The drive scene is a lightweight procedural 3D prototype, not photorealistic or based on a real road network. The improved browser scene is not included in the previously published debug APK unless that APK is rebuilt. There is no backend, email login, password handling, cloud sync, realistic physics, real road network or ray tracing in this version.

## Project layout

- `src/main.jsx` — screens, local save, route planner and Three.js driving loop.
- `src/style.css` — responsive visual system.
- `public/hero-truck.png` — home/garage artwork.
- `public/faizan-truck-source.zip` — downloadable source package, generated separately and excluded from itself.

## Production implementation roadmap

A complete simulator requires a multidisciplinary team, licensed content, substantial time and a game engine/backend. The following is an implementation plan, not a claim that these systems are implemented.

### 1. Foundation and screen flow

Move gameplay to Unreal Engine 5 (or another engine supporting the target platforms), with separate modules for UI, vehicles, simulation, traffic, world streaming, economy and online services. Flow: splash/loading → title → Play / Login / Account / Garage / Settings / Exit; Play → state and depot selection → cargo/route review → loading → driving → delivery results. Build accessible controller, keyboard and touch navigation and localized English/Hindi UI. Maintain PC/console/Android quality tiers rather than promise 4K on all devices.

### 2. World and rendering

License or author verified India state/UT borders, road networks, terrain, landmark and city assets; use a geospatial pipeline, level-of-detail and world partition for streaming. Build regional biome, highway, ghat, city, toll, dhaba and fuel-station kits. Implement physically based materials, time of day, volumetric fog and weather, wetness and reflections. Offer hardware ray tracing only where supported, with fallback reflections and performance profiling per platform.

### 3. Simulation and progression

Author truck and cockpit assets with licensed or fictional brands. Implement wheel/axle physics, engine torque, transmission, trailer constraints, damage, wear, fuel, road grip, input assists and multiple cameras. Add lane graph traffic, pathfinding, signals, avoidance and configurable traffic rules/fines. Implement contracts, cargo weight, navigation, tolls, finances, XP, unlocks, upgrades, garages and repair services. Test simulation behavior at varying frame rates and on a range of input devices.

### 4. Backend and account design

Use a managed identity provider for email/password, verification, password reset and guest-account linking; never store plaintext passwords. Build authenticated API endpoints for profile, versioned cloud saves, fleet, economy and cargo history using PostgreSQL and object storage for avatars. Treat server-side economy transactions as authoritative, enforce validation and rate limits, encrypt data in transit and at rest, and use idempotency keys for payouts. Define conflict resolution and offline sync, deletion/export and retention policies. Provide confirmation for destructive operations. Add monitoring, backups, migrations and security review before public release.

### 5. Delivery stages and verification

1. Agree target platforms, scope, art direction and content licensing; define frame-time and memory budgets.
2. Deliver a benchmark route with truck physics, AI, fuel, weather and save/load; validate hardware and gameplay.
3. Add account services and server-authoritative career with integration, security and recovery tests.
4. Expand map/content region by region; add multiplayer only if explicitly scoped.
5. Add automated unit/integration tests, telemetry, accessibility, localization, device testing, performance QA, storefront compliance and signed release builds.

This prototype has no authentication service, paid assets, game binaries, APK, installer or hosted cloud infrastructure. A production release needs all of these to be designed and deployed separately as appropriate.

## Android prototype

This project also includes a Capacitor Android wrapper. To build a debug APK, install Node.js 22, JDK 21, Android Studio and Android SDK 36, then run:

```sh
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The output is `android/app/build/outputs/apk/debug/app-debug.apk`. It is a debug-signed build of the web prototype, not a Play Store release; it has not been tested on all Android devices. A GitHub Actions workflow can build the same APK as a downloadable artifact. The original prototype limitations still apply.

## Unity starter kit

See [`unity-starter/README.md`](unity-starter/README.md) for C# vehicle, map/job, HUD and optional Supabase account/cloud-save scaffolding, scene wiring, architecture and limitations. It is separate from the playable browser/Android prototype and is not a complete Unity game.

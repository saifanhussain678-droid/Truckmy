# FAIZAN TRUCK / Truck Simulator India — Unity starter kit

This is **source scaffolding**, not a finished Unity project or APK. It complements the existing browser/Android prototype; it does not replace that app. It contains reusable C# components and a starter database schema, but **no Unity scenes, licensed road data, truck models, art, prefabs, configured backend or tests inside the Unity editor**. It has not been compiled or run in Unity in this environment. Its layout is an original, generic truck-simulator design, not a one-to-one copy of another game's assets or interface.

## What is implemented here

- WheelCollider-based prototype propulsion, braking, steering, selectable D/N/R, parking brake, five-step retarder, fuel and basic wheel visuals; touch wheel and press-and-hold buttons.
- Original HUD controller for speed, approximate RPM, fuel, damage, indicators, hazards, cameras and pause.
- Two-click route selection across 28 states and 8 UTs, with one approximate hub each and four illustrative contracts. Islands cannot produce a road contract; distance uses straight-line distance with a rough multiplier, not actual road routing.
- Guest profile/career saved in PlayerPrefs, account login/signup and reset-email request via Supabase Auth REST, optional version-checked save/load against a row-level-security table. Guest upload is explicit and only allowed to an empty cloud save. Network error is not treated as a new account.
- A simple flow controller with login, profile setup, garage and jobs panel hooks.

## What is not implemented

Production-ready scenes or UI art; live 3D garage/orbit; a real India road graph, borders, depots and highway routes; free roam, deliveries and their validation; purchase/dealership/customization/trailers/AI drivers; traffic, weather, mirrors, sounds, tilt, manual transmission, coupling or realistic vehicle/trailer physics; forgot-password completion/deep links, guest-to-auth identity linking, persistent login/refresh tokens, account deletion, server-authoritative economy, iOS deployment, 4K or 60 FPS guarantees. Indicators are visual HUD only. Cloud sync requires your own backend setup and has not been integration-tested. The browser prototype remains separate and does not use these Unity scripts or cloud services.

## Import and wire in Unity

1. Install **Unity 2022.3 LTS or newer** with Android Build Support and create a 3D URP project. Install/enable Unity UI (uGUI) through Package Manager if needed. Copy `Assets/FaizanTruck` from this kit into the new project's `Assets/` directory; Unity will generate `.meta` files. This kit has no prebuilt scene.
2. Create a road plane and a truck chassis GameObject, add a Rigidbody (start around 10,000 kg), a collision shape and `TruckController`. Create four WheelCollider children at the wheel positions, configure mass, radius, suspension and friction, then create four visual wheel transforms. In the Inspector configure two axles (front `steering`, rear `driven`) and optionally a lowered `centreOfMass` transform. Tune torque, brake and suspension on the target device: the defaults are illustrative, not validated vehicle dynamics.
3. Create a Canvas with an EventSystem. Add UI buttons and `HoldControl`: set `pressedValue` to `1` for throttle and brake, `-1` and `1` for the steering arrow buttons. In `On Value Changed (Single)` choose the truck's `SetThrottle`, `SetBrake` or `SetSteer` dynamic-float method. For the steering wheel attach `VirtualSteering` to a raycastable UI image, set its visual transform, and wire `On Steer` to `SetSteer`. The wheel is driven by a horizontal drag and centers on release. Do not use arrow steering and wheel simultaneously without implementing an input-mode selector.
4. Add `DrivingHud`, assign the truck, uGUI Text fields, left/right indicator images and a list of Camera components. Wire buttons to `ToggleLeft`, `ToggleRight`, `ToggleHazards`, `NextCamera`, `truck.ToggleEngine`, `truck.ToggleParkingBrake` and `truck.SetDirection` (-1, 0, 1). A Slider from 0–5, whole numbers, can call `SetRetarder`. Set the first camera to chase and the second to hood if those are the actual cameras you create; cockpit, parking and orbit need their own camera implementation. Call `DrivingHud.Pause(bool)` from pause/resume buttons. Reset all input while pausing in your own UI so a held pedal cannot resume unexpectedly.
5. Create login, setup, garage and jobs panels with a single `GameFlow` component. Assign panels, legacy uGUI InputFields for email/password/name/company, Text fields for status/profile/balance/level, XP Slider and a `SupabaseAccount`. Set the password InputField's content type to Password. Wire guest, login, signup, forgot-password, save-profile, jobs, garage and logout buttons to the corresponding public methods. Wire avatar choices using `ChooseAvatar(string)`. A loading animation/splash and panel visuals need to be authored separately.
6. Add `RouteSelection`, connect each region button to `SelectRegion(index)` using the order in `IndiaJobs.Hubs`, and subscribe to `Changed` to update labels, highlighted markers and the contract list. Show a clear 'road route unavailable' message for islands or an empty contract list. All hub coordinates and estimates are illustrative; do not draw them as real highway navigation. To pay a delivery, call `GameFlow.CompleteDelivery(contract)` only after implementing and validating a real destination trigger. Duplicate contract IDs are ignored locally.
7. Make a boot scene, add it to Build Settings, and build Android using your installed SDK/JDK. Test multi-touch, focus loss, Web requests, low memory and graphics on physical devices. iOS needs a Mac and Xcode. Before shipping, replace placeholder UI/art and test accessibility, localization and secure credential handling.

## Configure email and cloud save (optional)

1. Create your own Supabase project, enable email/password and email confirmation, configure redirect URLs and production SMTP, and run `Backend/supabase.sql` **once** in its SQL editor. The table uses RLS to limit each row to `auth.uid()` and deletes the row when the user is deleted. Configure the URL and **public legacy anon key** on `SupabaseAccount`. Never embed the service-role key.
2. Signup can require email verification; if no access token is returned, the player must verify the email and then sign in. Forgot-password currently only sends the email. Implement a secure mobile deep-link/password-update handler before offering a complete recovery flow.
3. `Load` returns revision `-1` for an absent row. `Save` inserts the first row or patches a row only if its revision matches; a conflict must be surfaced and resolved explicitly by reloading/merging rather than silently overwriting. Do not initiate multiple concurrent saves from the same session. Failed cloud writes currently stay in memory only, so add a durable encrypted queue, retry UX and explicit conflict resolution before production.
4. A local guest save remains on the device. After email login, `LinkGuestToEmptyAccount` is an explicit *upload of local progress*, not an identity-provider guest-account link; require a confirmation and never overwrite an existing account. Session tokens exist only in memory and expire; secure platform-keystore session persistence and token refresh are not implemented. Never store plaintext passwords or tokens in PlayerPrefs.
5. RLS protects users from reading/writing **other users' rows**, but the owner can alter their own balance and XP. For a real game, use server-authoritative delivery verification and economy transactions with idempotency keys, validation, audit logs, abuse/rate controls, backups and privacy/deletion compliance. The starter must not be used for real-money value or a competitive economy.

## UI wireframes — original layout

```
Splash -> Account (email/password | sign up | reset | guest)
       -> First profile (avatar | driver | company) -> Garage

GARAGE HUB
┌ driver / company / LV / XP ───────── ₹ balance / sync / account / settings ┐
│                        orbitable 3D truck bay (future)                      │
│ DRIVE       JOBS       DEALERSHIP      CUSTOMIZE      TRAILERS      GARAGES │
└─────────────────────────────────────────────────────────────────────────────┘

JOBS
┌ Origin / pickup ──────────────┬ India map and highlighted origin/destination ┐
│ Destination / drop-off       │  selection: 1st tap origin, 2nd destination   │
│ Contract, weight, km, ₹, XP  │  route line requires real licensed road graph  │
└ Select contract / Drive ─────┴──────────────────────────────────────────────┘

DRIVING
┌ GPS / route ─────── speed / RPM / fuel / damage ─────── utility menu ┐
│                        world / truck camera                           │
│ steering wheel or arrows / indicators     gear / retarder / pedals    │
└───────────────────────────────────────────────────────────────────────┘
```

## System design and build order

1. **Vertical slice:** one authored route, drivable truck, road collision, controllable cameras, fuel, jobs, delivery validation, save/load, original HUD and touch accessibility. Establish frame-time budgets and device tiers.
2. **World:** source/licence verified state borders and road/POI datasets; partition/stream regions, build lane and routing graphs and author Indian highway/city/ghat/stop kits. Estimate driveable routes rather than straight lines and handle ferry/island transitions explicitly.
3. **Vehicle:** authored WheelCollider or custom suspension with per-axle torque, gearing and differential; trailer hinge/weight, tire grip, brakes, damage and interior. Build modular truck and eight requested customization categories using data-driven inventory, pricing and validated transactions.
4. **Simulation:** lane-following traffic with rules, signals, collision avoidance and density; tolls, fuel, service, rest, energy, weather and time-of-day. Build responsive steering wheel, arrows and permission-aware tilt input; implement cameras, mirrors, sound and utility controls.
5. **Online:** versioned profile and inventory schemas; authenticated save service; verified deliveries and server-owned wallet, idempotent economy commands, reconciliation and explicit conflict UX; security reviews, backups, telemetry and account deletion.
6. **Release:** profiling per device and scalable URP rendering. 4K is a target only on supported hardware; 60 FPS and ray tracing cannot be promised on all mobile devices. Device QA, automated tests, privacy and platform compliance precede signed store releases.

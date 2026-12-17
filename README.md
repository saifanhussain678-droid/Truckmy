# FAIZAN TRUCK — early preview

A fresh-start, landscape home screen with an interactive truck-store preview and state/UT route-choice preview. Start using `npm start` and visit the server. Run `npm test` for catalog and route validation tests.

- The store's selected-truck artwork can be toggled to the chosen interior concept for all ten trucks. Truck 1 is the future default; the other nine are catalog entries with planned prices and top speeds. One tractor-only exterior image remains pending because the generated edit still included extra trailer wheels.
- The store is not an economy: purchasing, coins, owned-vehicle selection and fuel/mileage/protection/handling values are not implemented. Images are illustrations, not interactive 3D vehicles or cabins. The top speeds are placeholders and are not simulated.
- The route screen offers 28 states and 8 union territories via dropdowns, disallowing identical endpoints. Its generated background is a fixed illustrative example, not a geographic map, live map, real navigation, driving or a working road network. No jobs or rewards are implemented.
- Earlier road options were not saved, so no road design has been added. Home-screen statistics, currency and bonus in the artwork are decorative.

## Android preview

The APK is a debug build of this early preview, locked to landscape. It shows the selected home, truck store, route picker and controls illustration offline. It is not yet a driving game. To build: install Node 22, Pillow, JDK 21 and the Android SDK, run `npm ci`, `python3 scripts/build_web.py`, `npx cap sync android`, then `cd android && ./gradlew assembleDebug`.

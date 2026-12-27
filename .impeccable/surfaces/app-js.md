---
version: 1
slug: "app-js"
primary_target: "App.js"
related_targets: ["src/screens/HomeScreen.js","src/screens/DiaryScreen.js","src/screens/ScannerScreen.js","src/screens/InsightsScreen.js","src/screens/ProfileScreen.js"]
---

# Surface Brief: NutriLens Mobile App Redesign

- **Scope:** Full 5-screen React Native mobile app redesign (`HomeScreen`, `DiaryScreen`, `ScannerScreen` + `ScanResultSheet`, `InsightsScreen`, `ProfileScreen`, `ChatbotDrawer`, `BottomNavBar`, `BiometricsWizardModal`).
- **Visitor Mode:** `operate` (fast 5-second meal capture & daily nutrition tracking on iOS & Android adaptive mobile UI).
- **Platform:** `adaptive` (iOS HIG & Android Material 3 ergonomic standards, native iOS ARKit LiDAR module preserved).
- **Approved Visual Direction:** **Định Lượng Chuẩn Xác (Culinary Precision)** (`assigned`, HTML sketch `.impeccable/mocks/decision/assigned.html`, buildPath: `code`).

## Direction contract

**THESIS:** Turn daily Vietnamese calorie & macro tracking into a calm, high-precision daylight nutrition instrument that visually mirrors NutriLens's ARKit LiDAR 3D volumetric scanner—refusing generic flat teal wellness cards, rainbow macro pills, and emoji-cluttered chrome.

**OWN-WORLD:** Brushed warm-titanium canvas (`#F3F4F1` light / `#111513` dark), crisp white/graphite cards with 1px calibrated hairlines (`#DDE1DB` / `#262E2A`), deep matte graphite ink (`#1D2320`), international culinary-orange active energy accent (`#E04F26`), volumetric cobalt-cyan (`#0284C7`) for hydration & LiDAR 3D metrics, clinical jade (`#15803D`) for on-target status, and quarantined crimson (`#B91C1C`) reserved strictly for allergy/medical warnings. System SF Pro / Roboto typography with mandatory `tabular-nums`, vector-only icons (`@expo/vector-icons`), and 44–48pt touch targets.

**STORY:** Everyday Vietnamese users open NutriLens before eating, read remaining calories and macro balance in under 2 seconds, tap the elevated culinary-orange AR Scan FAB, lock their plate via ARKit LiDAR / Hybrid AI Vision, verify any clinical allergy warning immediately, and log the meal in under 5 seconds.

**FIRST VIEWPORT:** Adaptive safe-area header (`Hôm nay • date`, user greeting, matte graphite streak pill with orange indicator), followed by the hero Volumetric Calibration Arc Card (semicircular gauge with subtle SVG tick marks, bold remaining kcal readout, jade progress pill, and 3 aligned tabular macro progress tracks), 3-column color-ribbon quick meal cards (`Sáng`/`Trưa`/`Tối`), calibrated 9-segment Water Intake Card, high-contrast graphite Gemini RAG Next-Meal Card, and a 5-slot native BottomNavBar centered around a rounded-square `#E04F26` AR Scanner FAB.

**FORM:** Precision Culinary Scale (candidate 6 of 7 grounded directions, raised with per-meal identity color ribbons, tick-calibrated progress scales, and strict color quarantine), `seed:d8655a87f3d0a3a4`.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

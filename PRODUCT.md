# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Everyday Vietnamese health-conscious mobile users managing daily weight and calorie goals. Their core moment happens right before eating (at home, office lunch, or street/restaurant table): they pull out their phone, scan a plate of Vietnamese or mixed food in ~5 seconds, verify calories and macros at a glance, and log it with one tap. Secondary behaviors include tracking daily water intake, checking 7-day calorie trends, maintaining meal-logging streaks, and asking the clinical AI chatbot for meal/workout guidance.

## Product Purpose

NutriLens turns meal logging from tedious manual search into fast, accurate AR/AI visual nutrition tracking tailored to Vietnamese cuisine (30 calibrated dishes & ingredients from Flyway V6 plus hybrid Gemini AI Vision fallback for external dishes). Success means a user can open the app, immediately see remaining daily calories and next-meal guidance, scan and log a meal in under 5 seconds with clinical allergy/condition safety alerts, and review weekly progress effortlessly.

## Positioning

Unlike generic calorie counters built around manual text entry and Western food barcodes, NutriLens combines iOS ARKit LiDAR 3D volumetric estimation (with 2D reticle & hybrid Gemini AI Vision fallback), Flyway V6 calibrated Vietnamese food densities, and real-time clinical health-condition/allergy guardrails (Gout, Diabetes, Hypertension, Seafood/Nut allergies) inside one unified Vietnamese mobile experience.

## Operating Context

- **Environment:** Handheld mobile use in bright daylight, indoor office/dining lighting, and warm evening restaurant lighting; frequent one-handed thumb operation.
- **Core 5-Slot Navigation (Preserved):** `Trang Chủ` (Home), `Nhật Ký` (Diary), elevated center `Quét Món` (Full-Screen AR/2D Camera Scanner), `Thống Kê` (7-Day Insights), `Cá Nhân` (Profile & Biometrics), plus floating Clinical AI Chatbot FAB/Drawer and 5-Step Biometrics Onboarding Wizard.
- **Backend Integration:** Live production gateway (`https://api.nutrilen.app`) serving JWT auth with refresh rotation, 30-class volumetric nutrition analysis, hybrid AI Vision fallback, Gemini RAG next-meal recommendations (5-min auto-refresh & AppState resume), water intake sync, and clinical RAG + fitness chatbot.

## Capabilities and Constraints

- **Framework:** React Native `0.88.1` + Expo SDK `58` (`expo-dev-client` + `modules/nutrilens-ar` native Swift ARKit module on iOS, Expo Go 2D camera fallback on Android/iOS).
- **Mandatory Preservation:** Keep 100% of existing features, 5-tab navigation architecture, ARKit LiDAR + Hybrid AI Vision external dish scanner flow, clinical warning banners, all existing `testID` hooks, and 30 Jest test suites (97 passing tests) with zero regressions.
- **Styling Architecture:** Extract all React Native styles cleanly into `src/styles/*.styles.js` using `StyleSheet.create(...)` and shared design tokens in `src/styles/theme.js`; avoid cluttered inline style objects in JSX.
- **Localization:** Vietnamese-first UI copy and food taxonomy with clean metric units (`kcal`, `g`, `ml`, `cm³`).

## Brand Commitments

- **Name:** NutriLens (VN mobile app for smart AR nutrition tracking).
- **Existing App Icon & Identity:** NutriLens brand name and Vietnamese clinical tone are preserved; the legacy visual language (flat teal/gray cards and emoji-heavy badges) is explicitly open for full visual redesign.

## Evidence on Hand

- Existing React Native codebase in `mobile-app/src/` (5 screens, 24 components, 10 style modules, 30 Jest suites / 97 tests).
- 30 calibrated Vietnamese food items (`src/constants/foodsData.js`) with V6 volume/density and vector icon metadata.
- Production API contract (`src/config/api.js`) connected to `https://api.nutrilen.app`.
- Do not fabricate user testimonials, clinical certification claims, or unimplemented hardware capabilities.

## Product Principles

1. **Five-Second Meal Capture:** Every tap between opening the app and saving a scanned meal must feel instant, legible, and thumb-reachable.
2. **Data Clarity Over Decoration:** Daily calories remaining, macro balance, hydration, and 7-day trends must be scannable in under 2 seconds with tabular figures and clear visual hierarchy.
3. **Clinical Safety Without Alarm Fatigue:** Routine tracking stays calm and motivating; allergy and medical warnings cut through unmistakably only when triggered.
4. **Adaptive Native Craft:** Honor iOS and Android ergonomic norms (safe areas, 44–48pt touch targets, spring haptics/motion, crisp vector iconography) while maintaining one unmistakable NutriLens visual world.

## Accessibility & Inclusion

- Minimum 4.5:1 text contrast on all surfaces; tabular numerals for calorie/macro/water readouts.
- Minimum 44x44pt touch targets with generous spacing and `hitSlop` on compact controls.
- Full Vietnamese diacritic clarity across all font weights and sizes (minimum 12px micro-labels, 14–16px body).

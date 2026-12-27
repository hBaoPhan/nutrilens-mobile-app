# NutriLens Mobile Design System — Culinary Precision

This document captures the production design system built in `mobile-app/` (React Native 0.88 / Expo SDK 58).

## 1. Visual World & Principles

- **Visual Direction:** **Culinary Precision (*Định Lượng Chuẩn Xác*)** — a calm, daylight-first nutrition instrument aligned visually with NutriLens's iOS ARKit LiDAR 3D volumetric scanner.
- **Platform Mode:** Adaptive native (`iOS` HIG + `Android` Material 3 ergonomics), supporting both **Light Mode** (default daylight titanium) and **Dark Mode** (matte graphite).
- **Elevation Discipline:** Standard cards use crisp `1px` hairline borders (`COLORS.border`) without heavy drop shadows; soft shadows are reserved exclusively for floating actions (`BottomNavBar` AR FAB, `ChatbotFab`) and modal overlays.

## 2. Semantic Color Tokens (`src/styles/theme.js` + `src/context/ThemeContext.js`)

| Role | Light (`LIGHT_COLORS`) | Dark (`DARK_COLORS`) | Semantic Usage |
| :--- | :--- | :--- | :--- |
| `background` | `#F3F4F1` | `#111513` | App canvas |
| `card` / `border` | `#FFFFFF` / `#DDE1DB` | `#1A201D` / `#2B3530` | Elevated content surfaces & hairline dividers |
| `surfaceInverse` / `textInverse` | `#1D2320` / `#F7F8F6` | `#E8ECE9` / `#111513` | Active Streak pill, AI RAG card, primary neutral CTAs |
| `primary` | `#E04F26` | `#F2643A` | Energy arc, AR Scanner FAB & reticle brackets, Breakfast ribbon, Carbs |
| `water` | `#0284C7` | `#38BDF8` | Hydration segments, Protein, AR LiDAR 3D badge, Dinner ribbon |
| `success` | `#15803D` | `#34D399` | On-target status, Save confirmation CTA, Lunch ribbon, Fat |
| `danger` | `#B91C1C` | `#F87171` | **Quarantined** strictly for clinical allergy banners & destructive actions |

## 3. Typography & Numerals

- Uses adaptive system sans (SF Pro on iOS, Roboto on Android) for crisp Vietnamese diacritics and dynamic accessibility scaling.
- **Tabular Numerals (`TYPOGRAPHY.tabularNums`):** Applied consistently (`fontVariant: ['tabular-nums']`) across every kcal, gram, ml, cm³, date, and percentage readout.
- **Scale:** Hero remaining kcal (`38px / 900`), Screen H1 (`21–23px / 800`), Card Title (`16–18px / 800`), Body (`14–15px / lineHeight 21–22`), Micro labels (`11–12px / 700–800`).

## 4. Iconography & Touch Targets

- **Vector-Only Structural Icons:** All chrome, navigation, hydration, meal-time, clinical alert, and empty-state icons use `@expo/vector-icons` (`Ionicons` & `MaterialCommunityIcons`). Food dishes render via `<FoodIconBadge />`.
- **Ergonomics:** Minimum `44–48pt` tap targets on primary actions and tab slots with `hitSlop` on compact controls; safe-area clearances preserved on every screen.

## 5. Signature Components & Screen Patterns

1. **5-Slot BottomNavBar:** `Home | Diary | [Elevated #E04F26 Rounded-Square AR FAB] | Insights | Profile`, with crisp `5px` active indicator dot.
2. **Home Volumetric Calibration Arc:** Semicircular SVG gauge with 5 calibration ticks and `remaining kcal` hero readout unified above the 3-column tabular Macro breakdown, followed by color-ribbon Quick Meal cards, 9-segment calibrated Water Intake tracker, and Matte Graphite Gemini RAG Next-Meal card.
3. **Diary:** Hairline DateStrip, segmented Meal Filter tray, top-ribbon MealLogCards (`3px` per-meal color identity), and adaptive modals.
4. **AR LiDAR Scanner & ScanResultSheet:** Optical dark viewfinder with `#E04F26` brackets and cyan/jade AR telemetry pills; slide-up Result Sheet with quarantined crimson allergy warnings, 4-column tabular metric bar, Hybrid AI Vision deep-rescan action, and Clinical Jade save CTA.
5. **Insights & Profile:** Calibrated 7-day SVG bar chart + Trend Assessment Card; Profile features Light/Dark switcher, fast 1-tap **"Sửa Thông Tin"** inline biometrics quick-edit form (`BiometricsWizardModal` reserved for first-time registration onboarding), and accessible checkmarked clinical condition/allergy chips.
6. **Clinical AI Chatbot:** Matte Graphite + Jade-ring floating FAB opening a Light/Dark adaptive slide-up drawer with `15px` bubbles and auto-sized horizontally scrollable quick-reply chips (nutrition + workout coaching).

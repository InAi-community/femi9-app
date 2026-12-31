# Building a screen

One React Native (Expo) codebase for Android and iPhone. The board has 211 drawings, each with a code (A1 to F33).

## The recipe
1. Add the drawing to `src/dev/frames/<area>.ts`: title, `ref` (the drawing's name on the board), `path`, whose sample data (`who`), and optional `state` (changes to that data) and `ui` (starting values the page reads with `useFrameUi()`).
2. Make the page in `src/app`. Use `@/ui` for every visible part, sample women from `dev/personas.ts`, and real logic from `lib/` and `state/selectors.ts`. Several drawings are often one page in different states: build one page, not one file per drawing.
3. Compare: `npm run preview`, then `python3 scripts/compare.py C` (a letter, or codes). The drawings are in `docs/drawings/`; the top of the script says what to install once. Look at `compare/sheet-1.png`: drawing left, app right. A difference under about 3 is a match; text that wraps differently is fine.
4. `npm run typecheck`, `npm run lint`.

`src/ui/index.ts` lists the parts. `docs/moonlight.css` has the drawn sizes of anything not there yet.

Build by type, not one by one: lists of rows, one big answer (`Moment`), sheets, forms, charts. Pages that differ only in words are one component with a data table.

## Rules
- **Colours are locked.** Only `color`, `paint` and `shadow` from `styles/tokens.ts`. Never tone anything down.
- All text goes through `T`: `v` for size, `w` for weight, `c` for colour. Never set fontWeight or fontFamily.
- All taps go through `Press`, `Button`, `Row` or `RoundButton`. Smallest tap area is 44.
- Works on both phones: no Android-only or iPhone-only library, no `window` or `document`, no HTML tags. Space for the phone's bars comes from `Screen` and `useRoom()`.
- `backgroundImage` (gradients) and `boxShadow` take CSS text and work on both phones. There are no CSS masks: bake a fade into the picture instead (`assets/img/*-fade.webp`).
- Going places: `href` or `router.push` to go deeper, `goUp(parent)` to go back, `resetTo('/home')` when a flow ends. From a sheet use `leave(href)` so the sheet closes first.
- Sheets for one page: `const { name, open, close } = useSheet()` and `{name === 'x' && <Sheet .../>}` after `<Screen>`. Sheets used by many pages are in `components/sheets`.
- To one of the five tabs from a page above them (History, Privacy): `openTab('/ask')`. `push` and `navigate` put a second copy of all the tabs on top.
- A page under the next one stays alive. After a send button works, set `busy` back to false, or Back finds it stuck.
- Saving a day's log: `saveDay` in `state/actions.ts`. It holds the one rule for when bleeding starts a period, and returns the Undo.
- A tab page goes in `src/app/(tabs)/`. Pages below it (`/track/calendar`) go in `src/app/track/`.
- An "off" button still answers a tap by saying what is missing.
- Anything a server must do is a function in `src/services` with `TODO(backend)`. Open questions for Femi9 are `TODO(client)` or `TODO(legal)`; medical numbers live only in `data/limits.ts`.
- Under 18s never see fertile days, ovulation, pregnancy tests, Ask, Shop or comments.
- **Movement** lives in `ui/motion.tsx` and its times in `tokens.motion`. Use `Chosen` (a choice fades in), `Pop`, `Rise`, `Float`, `Steps` and `buzz()`. Wrap any other animation's time in `ms()`, so it is off when the phone asks for less motion. Nothing loops except loading and pictures that breathe.
- `react-native-worklets` and `react-native-reanimated` are only used inside expo-router, but stay in `package.json` at the exact versions Expo names (`node_modules/expo/bundledNativeModules.json`). A newer one breaks the Android build.

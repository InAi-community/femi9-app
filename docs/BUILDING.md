# Building a screen

One React Native (Expo) codebase for Android and iPhone. The board has 211 drawings, each with a code (A1 to F33).

## The recipe
1. Add the drawing to `src/dev/frames/<area>.ts`: title, `ref` (file name of the drawing), `path`, whose sample data (`who`), and optional `state` (changes to that data) and `ui` (starting values the page reads with `useFrameUi()`).
2. Make the page in `src/app`. Use `@/ui` for every visible part, sample women from `dev/personas.ts`, and real logic from `lib/` and `state/selectors.ts`. Several drawings are often one page in different states: build one page, not one file per drawing.
3. Compare: `npm run preview`, then `REF=<drawings> python3 scripts/compare.py C` (a letter, or codes). Look at `compare/sheet-1.png`: drawing left, app right. A difference under about 3 is a match; text that wraps differently is fine.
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
- A tab page goes in `src/app/(tabs)/`. Pages below it (`/track/calendar`) go in `src/app/track/`.
- An "off" button still answers a tap by saying what is missing.
- Anything a server must do is a function in `src/services` with `TODO(backend)`. Open questions for Femi9 are `TODO(client)` or `TODO(legal)`; medical numbers live only in `data/limits.ts`.
- Under 18s never see fertile days, ovulation, pregnancy tests, Ask, Shop or comments.

## Who owns what while three people build at once
| Part | Pages | Files |
|---|---|---|
| Sign-up and questions, shared parts, merging | A, B and the six Homes | everything not listed below |
| Every day, Community, Ask, Profile | C, E | `app/(tabs)/{track,community,ask,profile}.tsx`, `app/{track,history,day,period-date,summary,articles,saved,doctor,lock-screen,community,profile,unlock,goodbye,help}`, `components/{daily,community,profile}/`, `dev/frames/{daily,community}.ts` |
| Life stages, errors, empty, loading | D, F | `app/{pregnancy,baby,planning,menopause,stage,suggest,status}`, `components/{stages,errors}/`, `dev/frames/{stages,errors}.ts` |

Note: `app/stage/change.tsx` is part of life stages; `app/stage.tsx` (the first choice) is sign-up.
Don't edit files you don't own. If a shared part is missing or wrong, make it in your own `components/` folder, or message the integrator. Error states that sit on someone else's page (offline Home, empty Community) only need their entry in `dev/frames/errors.ts` with `ui` values; tell the page's owner if the page doesn't show that state yet.

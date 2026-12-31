# Femi9 app: instructions for AI coding agents

One React Native app (Expo SDK 58, React Native 0.88, React 19, TypeScript, expo-router, zustand) for **Android and iPhone**. A women's health app for India, ages 11 and up, six life stages. All 211 designed screens are built and work with data on the phone. There is **no backend yet**. The web build exists only to compare screens with the drawings: never treat this as a web app.

## Read before you change anything
| Task | Read |
|---|---|
| Any task | This file, and the part of `docs/FLOW.md` for that screen |
| Find a screen by code or address | `docs/SCREENS.md`, and look at `docs/drawings/<code>.webp` |
| Build or change a screen | `docs/BUILDING.md` |
| Connect the server | `docs/HANDOFF.md`, `docs/ROADMAP.md`, `src/state/types.ts`, `src/services/` |
| Change wording, rules or a number | `docs/OPEN-POINTS.md`, `docs/PRD-DIFFERENCES.md` |
| Why it looks this way | `docs/STORY.md` |

## Commands
```
npm install
npm run typecheck && npm run lint && npm test    # before every commit, under a minute
npm run android / npm run ios                    # needs Android Studio / a Mac with Xcode
npm run preview && python3 scripts/compare.py C6 E   # app next to its drawing, in compare/sheet-1.png
```
Open `/screens` in a development build, or add `?frame=C8` to an address, to see any drawing with sample data.

## Where things go
| You need | It is in |
|---|---|
| A page | `src/app/<address>.tsx`. Tabs in `src/app/(tabs)/` |
| Any visible part: `Screen Button Row Rows Field Sheet T Title` and more | `@/ui`, never a new one before checking there |
| A sheet used by many pages | `src/components/sheets/` |
| Stage questions | `src/data/questions.ts`: data only, one component draws them |
| Medical, legal and limit numbers | `src/data/limits.ts`, nowhere else |
| Sums about cycle, pregnancy, baby, menopause | `src/lib/`, no React, tested in `tests/` |
| Changing her data | A function in `src/state/actions.ts` |
| Reading worked-out data | `useCycle usePregnancy useBaby useAge` in `src/state/selectors.ts` |
| Server or phone features | `src/services/`, nowhere else |
| Who may see what | `useGuard()` in `src/app/_layout.tsx` |

## Hard rules
1. **Under 18s** never see fertile days, ovulation, pregnancy, tests, Ask, Shop, offers, stories or commenting. Anything new for adults must be closed to teens in the page and in the guard. Enforce it on the server too.
2. **Colours are locked.** Use `color`, `paint` and `shadow` from `src/styles/tokens.ts`. Never dull, lighten or add a tone.
3. **Never invent medical content.** Don't change a number in `limits.ts`, a danger sign, a vaccine or a result rule without a decision from Femi9's doctors. Mark new ones `TODO(medical)`.
4. **Never show or ask for the baby's sex** in pregnancy. The girl or boy choice after birth only picks the WHO chart.
5. Lock screen texts are the fixed ones in `docs/HANDOFF.md`. No health words in a push, a log line, a URL sent to a server, or analytics.
6. Every estimate says "likely" or shows a range. The app never diagnoses.
7. Secrets, keystores and service files never go in the repo. The AI key lives on the server only.
8. Android and iPhone both, always. No `window`, `document`, HTML tags or one-platform library.
9. Words are plain and short, for women who may not read much: "After period", not "Luteal". No em-dashes in the app's text.
10. Ask before adding a dependency. `react-native-worklets` and `react-native-reanimated` stay at their exact versions: newer ones break the Android build.

## Mistakes already made once. Don't repeat them
- `router.push('/ask')` from a page above the tabs opens a second copy of all tabs. Use `openTab()`.
- Opening a page from a sheet: `leave(href)`, or the sheet is still there on the way back.
- A flow that ends: `resetTo('/home')`, or Back walks into the finished flow.
- A page stays alive under the next one. Set `busy` back to false after a button works.
- Save a day only with `saveDay()`: it also decides when bleeding starts a period.
- A stage changes only in `finishQuestions()` or `moveTo()`, never by setting `stage`.
- `fontWeight` and `fontFamily` do nothing good here: use `T` with `v`, `w`, `c`. Tamil and Hindi need its extra line height.
- Endless loops with one item per day (the ring once drew a dot for every day since her last period). Cap them.
- No CSS masks in React Native. Bake a fade into the picture.
- Any animation goes through `src/ui/motion.tsx`, so it stops when the phone asks for less motion.

## How to work fast here
- Start from the code (`C6`): `docs/SCREENS.md` gives the file, `docs/FLOW.md` what leads there and what follows. No need to read the whole repo.
- Several codes are often one page in different states. Extend that page, don't add a file per drawing.
- Pages that differ only in words are one component with a table.
- Change one thing, compare that code, then run the three checks once at the end.
- `grep -rn "TODO(backend)" src` is the full list of places where the server plugs in.
- If the drawing, the PRD and the code disagree: medical and legal decisions first, then the drawing and the app, then the PRD (`docs/PRD-DIFFERENCES.md`). If that doesn't settle it, ask. Don't guess.

## Done means
- `typecheck`, `lint` and `test` pass. New sums have a test.
- It works for a teen, for someone with no data yet, and offline.
- The changed screen was looked at next to its drawing, or the drawing's change was agreed.
- A new page is in `docs/FLOW.md` and `docs/SCREENS.md`. An open question is a `TODO(client|medical|legal|content|backend|native)` with one line saying what is missing.

# How we got here: the idea, the design, the method

## The product in short
A free wellness and tracking app for Femi9 and Lumi9, for Android and iPhone, in English, Tamil and Hindi. One app for a whole life: first period, everyday cycle, planning a baby, pregnancy, motherhood, menopause. She picks her stage, logs in seconds, and sees where she is each time she opens it. The app sells nothing: Shop opens the brands' websites. "FL9" is the working name in the PRD; the app says Femi9 until the final name is chosen.

## The first impression: three directions (23 December 2026)
The same app was designed three times, each with its own 3D artwork, to answer one question: how does she find out it is day 13?

| Direction | The idea | She learns it from | Good at | Needs care |
|---|---|---|---|---|
| 1 Sunrise, yellow | A friendly good morning | A ring of 28 blocks | Being remembered, friendly at every age | Bright yellow needs white space |
| **2 Moonlight, violet** | A quiet room at the end of the day | One large, thin number | Being read in seconds, in any light | Can look like a sleep app |
| 3 Lotus pond, teal | A private garden that talks to her | A sentence | Explaining, like a person would | Slowest to draw |

What all three shared is still true today: one app for her whole life, honest guesses (solid is logged, dashed is predicted), privacy said where it matters, and consent on one page with nothing ticked for her.

**Moonlight was chosen.** The moon has phases and so does she. The violet comes from Femi9's own logo and stays away from the pink people expect here. Amber has one job: today and the fertile days. The typeface, Anek, exists in Latin, Tamil and Devanagari, so all three languages look like one app.

## From direction to 211 screens
| When | What changed | What it taught us |
|---|---|---|
| 23 Dec | First version, colourful | Lively, but crowded |
| 23 Dec | A calmer second version | Too muted. **Calm must come from space, never from dulling colours** |
| 25 Dec | Moonlight chosen, in its first, bright colours | Colours locked from here on |
| 29 Dec | Decluttered, 40 screens | One answer per page. Days in a row that scrolls |
| 31 Dec | All 211 screens, a richer Home | A curved day row, the ring, one food card. Rich without clutter |
| 31 Dec | Every screen audited | The rules below |
| 31 Dec | Built in React Native, compared, audited again | [HANDOFF.md](HANDOFF.md) |

## The design rules, and why
1. **Easy for someone who doesn't read much.** Plain words: After period, not Follicular. Normal delivery. Diaper. On and Off are written, not only shown.
2. **The thumb never moves.** The main button and plus and minus sit at one height on every page. Answers start at one height.
3. **One main thing per page**, one way out under it, no second Skip at the top.
4. **Never ask twice.** Age comes from the birth date. That removed four questions.
5. **Colour never works alone.** Always with a word or a shape. Every row that opens something has an arrow.
6. **Guesses look like guesses.** Dashed, outlined, "likely", or a range for teens and varying cycles.
7. **She decides.** The app suggests a stage, she confirms. A strange number gets a question, not a block.
8. **No guilt.** "Checked in 5 of the last 7 days", never a broken streak. Milestones are never "late".
9. **Private by default.** Nothing about her body on the lock screen. Comments reach only the team.
10. **Movement is gentle.** Choices fade in, the ring draws once, pictures float slowly, a light tap is felt in the hand. All of it stops with the phone's reduce motion setting.

The numbers behind these (sizes, spacing, colours, times) are in `src/styles/tokens.ts`; the style guide sheets are in `reference/style-guide/` of the handoff zip.

## The method, and why it was quick
1. **Decide on paper first.** PRD, then a map of every button, then pictures, then code. Changing a picture is cheap.
2. **Give every screen a code** (A1 to F33) that never changes. The drawing, the sample data, the page and the check all use it.
3. **Build by type, not by screen.** 211 drawings became about 75 pages: one question component for 35 questions, one Home per stage, shared rows, forms, sheets and "one big answer" pages.
4. **Base first, then three parts side by side**: sign-up and base, daily use with community and profile, life stages with errors. Each part owned its own folders, so merging lost nothing.
5. **Sample women** (`src/dev/personas.ts`) and a fixed clock put any screen in the exact state of its drawing.
6. **Compare on contact sheets**: eight screens at a time, drawing next to app, and a number for the difference.
7. **One place for each kind of thing**: medical numbers, questions, permissions, server calls. A doctor or lawyer reviews one file.
8. **A separate audit at the end** by someone who hadn't built it: same thing built twice, dead ends, copies of tabs, what a teen can reach.

Keep this way of working for what comes next: a code, a drawing or agreed words, the smallest change, a comparison, the checks.

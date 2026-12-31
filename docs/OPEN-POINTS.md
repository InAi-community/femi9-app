# Open points, by who can close them

`grep -rnE "TODO\((backend|client|medical|legal|content|native)" src` shows each one at its place in the code.

## Must be fixed before real women use it (developer)
| Point | Now | Do |
|---|---|---|
| **Her logs aren't tied to her account** | Logging out keeps them on the phone, and any sign-in there opens them | Store the account id with the data. Another account clears the phone first, or gets its own store |
| **Skipping the birth date** | "I already have an account" goes to sign-in, and a new person is never asked her age | A new account without a birth date goes to `/birthday` before `/name`. The server refuses adult features without one |
| **A teen can't sign in again** | After logging out only Google and Apple are offered | A phone code page for returning teens. Needs a small design |
| **Data isn't encrypted on the phone** | Plain AsyncStorage | An encrypted store, key in `expo-secure-store` |
| **PIN tries start again** when the app restarts | Kept in memory | Save the count, and wait longer after each round |
| **Hide app preview does nothing yet** | The switch is saved only | `expo-screen-capture`, or hide the switch |
| **Download my information** | Says PDF and spreadsheet, gives a JSON file | Make the files on the server, or change the words |

## Femi9 decides
- Everything marked "To confirm" in [PRD-DIFFERENCES.md](PRD-DIFFERENCES.md)
- Whether and how to ask about hormonal birth control
- The final name, and the app id: `in.femi9.app` is a placeholder and **can't change after release**
- How early a baby was born: the app asks yes or no and assumes 4 weeks
- Where she adds a check-up: there is no page, so real users never see "Next check-up"
- Whether to save her doctor's number: "Call my doctor" opens an empty dialler
- Links: Shop pages, diaper size page, store links, support and grievance officer emails
- Which growth chart to use when she prefers not to say girl or boy: the app uses the girls' chart

## Femi9's doctors confirm
- Every number in `src/data/limits.ts`: cycle, late days, fertile days, blood pressure 140/90, week 28 movement check, check-up weeks
- "When to see a doctor", pregnancy danger signs, the contraction timer's advice, recovery notes
- Vaccine list and milestones (`src/data/baby.ts`): samples, and the list stops at 9 months
- WHO growth table source (`src/data/who.ts`), and the sizes and tests by week (`src/data/pregnancy.ts`)
- Mood check: questions 2 and 3 and when to say "please talk to someone"
- Menopause result rules (`src/lib/menopause.ts`)
- Food wording, and the urgent word list in all three languages

## Legal advisor confirms
- Consent wording, Terms and Privacy Policy (placeholder text now), and which version she agreed to
- Teens: parent consent, whether a parent may see anything, commenting and AI chat
- How many days until data is deleted (the page says "[X] days")
- Helpline 14416 (Tele-MANAS) and 112, both samples until confirmed
- Both stores' rules for health apps and users under 18, and Indian rules on children's data

## Content and translation
- Tamil and Hindi: no translated text yet, only the language choice and fonts
- Articles, tips by stage and routine, audio, story pictures, videos, 40 baby pictures
- Community starter posts

## Long waits: start these first
SMS registration (DLT) for codes in India, Google Play and Apple developer accounts in Femi9's name (with the D-U-N-S number), legal review, doctor review, translation.

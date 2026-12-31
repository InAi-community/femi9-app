# Developer handoff: the technical side

New here? Start with [START-HERE.md](START-HERE.md).

One React Native app (Expo SDK 58, React Native 0.88, TypeScript, expo-router, zustand) for Android and iPhone. Every page of the Moonlight board works with sample data. There is no backend: everything a server must do is a function in `src/services` marked `TODO(backend)`.

`grep -rn "TODO(" src` lists every open point: `backend`, `client` (Femi9 decides), `medical` (Femi9's doctors), `legal`.

## Where things are
| Folder | What |
|---|---|
| `src/app` | Pages. The file path is the address. `_layout.tsx` holds the rules for who may see what. |
| `src/ui` | The Moonlight parts: buttons, rows, fields, sheets, calendar, cycle ring, tab bar |
| `src/components` | Bigger pieces used by pages: Homes, sheets, questions |
| `src/lib` | Date, cycle, pregnancy, baby, menopause and form logic. No React. Tested in `tests/` |
| `src/data` | Words, questions, vaccines, WHO growth tables. **All medical and legal numbers are in `limits.ts`** |
| `src/state` | `types.ts` is the shape of her data, `actions.ts` every change to it, `store.ts` saving |
| `src/services` | The only files that touch a server or the phone |
| `src/dev` | Sample women and the 211 drawings. Not reachable in release builds |

## What works and what is a stand-in
| Works on the phone now | Stand-in until the backend |
|---|---|
| All pages, sheets, back button, and the under 18 rules | Google and Apple sign-in, SMS codes |
| Cycle, fertile days, pregnancy week, growth, vaccine and menopause sums | Community posts, private replies, the AI chat (sample answers) |
| Logging, history, insights, kick counter, contractions, wind-down | Push messages |
| Her data kept on the phone, app lock with a PIN | Saving to a server, download and delete on the server |

## How the screens were checked
All 211 drawings were compared with the app in the web preview at iPhone size (390 by 844), side by side on contact sheets. Nothing was measured by hand screen by screen, and only the first screenful of long pages is compared. Known small differences:
- Some titles and lines wrap at a different word. The board uses `text-wrap: balance`, which React Native doesn't have.
- F8 (needed ticks missing) shows the page scrolled down to the ticks, as it really is. The board left out the list above them.
- C18 (delete a log) opens over that day's page, where the Delete button is. The board shows it over History.
- D17 shows the high reading in the row behind the sheet. The board still shows the older one.
- D37 also lists vaccines already given.

Not checked: other phone sizes, large text set on the phone, TalkBack and VoiceOver, Tamil and Hindi text.

## Connecting the backend, in order
1. **Sign-in** (`services/auth.ts`): real Google (both phones) and Apple (iPhone), and SMS codes for under 18s and parents. In India, SMS needs DLT registration, which takes days: start it first. Mock codes: any 6 digits work, `000000` is wrong, `999999` is expired.
2. **Saving her data**: see below.
3. **Consent**: save what she agreed to, which version of the text, and when. The three places are marked in `app/consent.tsx`, `app/teen/parent-code.tsx` and Profile > Privacy.
4. **Reminders**: push token after `device.askForNotifications()`, then FCM and APNs. At most 3 a day, none between 10 pm and 8 am.
5. **Community and Ask** (`services/community.ts`, `services/ask.ts`): repeat the word checks from `lib/validate.ts` on the server, in Tamil and Hindi too. The AI is called from the server only.
6. **Download and delete my data** (`services/device.ts`, Profile > Privacy).

## Saving her data
`state/store.ts` keeps one `AppState` object and `services/storage.ts` writes it to the phone after every change. The quickest path: keep this as the offline copy, and in `state/actions.ts` also send each change to the server (each action is one write). On sign-in, load the server copy and put it in with `useApp.setState`.

Before launch: AsyncStorage is **not encrypted**. Move the on-phone copy to an encrypted store (for example MMKV with a key in expo-secure-store). The server must be in India and encrypted, because the consent page says so.

Also before launch, on the server side of sign-in:
- **Tie the phone copy to the account.** Logging out keeps her logs on the phone, and any mock sign-in opens them. Real sign-in must check it is the same account, or clear the phone first. "Forgot PIN" relies on the same check.
- **An under-18 can't sign in again** after logging out: "I already have an account" only offers Google and Apple. She needs a phone code there, and the board has no such page.
- **PIN tries** start again when the app is closed (`app/unlock.tsx`).

## Lock screen texts
From the PRD. A push only ever says one of these. Never the words period, pad, pregnancy or any symptom.
| Kind | Says | Opens |
|---|---|---|
| Daily tip, at the time she picks | "Your daily tip is ready" | Home |
| Tracker reminder | "You have a new update" | Track |
| Community or offer (adults who opted in) | "New post from FL9" or "You have a new reply" | Community |

One of each kind a day at most. No offers for the first 2 to 3 months. After 7 days away, one gentle reminder and then nothing until she returns.

## Tamil and Hindi
The language page saves her choice and the fonts for all three scripts are in the app. The words are English only: no translations were supplied. Move the text in `src/data` and the pages into an i18n library (for example i18next) when they arrive.

## What each store needs
An installable Android test file is built by GitHub Actions (next section). The iPhone app has never been built or run: that needs a Mac or EAS. Pages were checked in the web preview at iPhone size, not on a set of real phones. **First job: go through [FLOW.md](FLOW.md) on one Android phone and one iPhone.**

| | Android | iPhone |
|---|---|---|
| Account | Google Play Console, one payment | Apple Developer Program, yearly |
| Build | Android Studio, or `eas build -p android` | A Mac with Xcode, or `eas build -p ios` |
| App id | `in.femi9.app` in `app.json`: a placeholder, can't change after release | same |
| Signing | Upload key, kept by Femi9. Never in the repo | Certificate and profile, EAS can manage them |
| Push | Firebase project, `google-services.json` | APNs key |
| Sign-in | Google client id with the signing key's SHA-1 | Google client id, plus Sign in with Apple (required next to Google) |
| Store forms | Data safety, Health apps declaration, target age and content | App privacy, age rating, health claims |
| Try on | 3 button and gesture navigation, a small cheap phone | A phone with a notch, and Face ID |

Both stores ask for a privacy policy link and a way to delete the account from outside the app. The app has users under 18, so have legal check the Families policy and Indian child data rules before the forms are filled in.

Phone differences already handled: safe areas, keyboard, Android's back button (closes a sheet first), date and time pickers, notification permission, Face ID text, Apple button hidden on Android.

## Trying it on an Android phone
`.github/workflows/android-test-build.yml` builds an installable file after every push of code to `claude/project-thread-oh6b1s` (change `branches:` in it once the work is on `main`) and puts it on the `test-build` release as `femi9-test.apk`. It has its own name and id (`in.femi9.app.test`), sample data, and an "All screens (test)" link on the first page. It is signed with the public debug key: never send it to a store. Before launch, delete the release and the workflow, or point it at your own signing.

## Differences from the board
- Font: the board and its style guide use **Anek** (Latin, Tamil, Devanagari), so the app does too.
- A teen is now asked her name (`/name`), because her parent's page uses it. The board has no such page in the teen flow.
- Hormonal birth control is never asked, though the PRD hides ovulation for women who use it. Add a question with the id `hormonal` and the rule works.
- There is no page to add a check-up. The sample women have one made-up visit (`components/visits.ts`); a real user sees none.
- "Born early" doesn't ask how early: 4 weeks is assumed for the growth chart.

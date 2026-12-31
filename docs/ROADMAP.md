# What comes next, in order

Each step can be shipped to testers by itself. The order puts slow outside work and safety first. No backend has been chosen: the PRD's needs are that data stays **in India**, is encrypted, and can be downloaded and deleted.

## 0. Take over
- Get the code (see [START-HERE.md](START-HERE.md)), run the three checks, open the app on an Android phone and an iPhone.
- Walk every diagram in [FLOW.md](FLOW.md) on both. Try a small cheap Android, large text, TalkBack and VoiceOver: none were tried yet.
- Review and merge pull request 1 into `main`, make `main` the default branch, and point the test build workflow at it.
- **Done when** both phones run the app and what breaks is on a list.

## 1. Start the long waits
See the end of [OPEN-POINTS.md](OPEN-POINTS.md). None of it needs code.

## 2. Accounts and her data
- Choose the backend. Real Google, Apple and SMS sign-in in `src/services/auth.ts`.
- Close the first five points of [OPEN-POINTS.md](OPEN-POINTS.md) in this step: they all depend on real accounts.
- Copy her data to the server, with the phone as the offline copy. Every change already goes through `src/state/actions.ts`.
- Record consent: what, which text version, when, and for teens who confirmed.
- **Done when** she signs in on a second phone and finds her logs, another account on the same phone finds none, and a teen can come back.

## 3. Content and the admin panel
- Articles, tips, posts, stories, vaccines and questions from the server, in three languages. Today they are in `src/data/`.
- The admin panel is a separate web app. **It isn't designed.** The PRD lists its two roles and what each may do.
- **Done when** the team publishes a post without a developer.

## 4. Notifications
- Push token, the three texts, at most three a day, quiet hours, one gentle reminder after 7 days away.
- **Done when** no message can carry a health word, whatever the server is asked to send.

## 5. Community, then Ask
- Replies from the team's inbox, urgent words checked again on the server.
- AI only through the server: the rulebook, her stage but never her name or number, 10 a day counted there, not for teens.
- **Done when** a set of dangerous questions in all three languages gets a safe answer every time, checked by a doctor.

## 6. Download, delete, withdraw
- Real files, real deletion, and a way to delete the account from outside the app (both stores ask for it).

## 7. Tamil and Hindi
- Move the words into a translation library, then check every page for lines that no longer fit.

## 8. Release
- Security review, crash reporting without health data, store forms, own signing keys, a closed test, then release in steps.
- Delete the `test-build` release and its workflow.

## What the server must offer
A suggestion, taken from the functions already in `src/services`. The app only needs these to change; the pages stay as they are.

| Now in the app | Server |
|---|---|
| `auth.signIn(provider)` | Checks the Google or Apple token. Returns the account, and whether it is new |
| `auth.sendCode(phone)`, `verifyCode(phone, code)` | Sends and checks codes, counts tries (3), locks for 15 minutes. Codes last 10 minutes |
| `auth.signOut()` | Ends the session |
| `storage.load()`, `save()` | Her record, and each change to it with a time, so the newest wins |
| `community.feed()` | Posts for her stage, language and age group, 10 at a time, pinned first |
| `community.like()`, `send()`, `remove()` | Counts only, never names. Comments checked for urgent words, numbers and links |
| `askQuestion(text)` | Limit, rulebook, AI, answer with "see a doctor if" |
| `device.askForNotifications()` | Then: save the push token and her choices |
| `device.downloadMyData()`, `closeAccount()` | Make the files. Delete everything, and confirm by message |

Her record is `AppState` in `src/state/types.ts`. As tables: user, consent (one row per event), answers, periods, day logs, tests, pregnancy, scans, vitals, kicks, contractions, movement, babies, growth, vaccines given, baby logs, saved and liked, chats, Ask messages, settings. Keep health tables apart from name and phone, and keep them out of the admin panel.

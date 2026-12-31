# The app's flow, screen by screen

Every screen has a code (A1 to F33). `docs/drawings/<code>.webp` is its drawing and [SCREENS.md](SCREENS.md) lists each code with its address and file. This page was written from the code, so it says what the app does today. "Address" means the expo-router path; `?sheet=log` means a sheet open over that page.

Contents: [1 The whole app](#1-the-whole-app-on-one-page) · [2 Who may see what](#2-who-may-see-what) · [3 Opening the app](#3-opening-the-app) · [4 Adult sign-up](#4-sign-up-18-and-over) · [5 Teen sign-up](#5-sign-up-11-to-17) · [6 Stage questions](#6-stage-questions) · [7 Every day](#7-every-day-logging-and-the-cycle) · [8 The six stages](#8-the-six-stages) · [9 Changing stage](#9-changing-stage) · [10 Community](#10-community) · [11 Ask](#11-ask) · [12 Profile](#12-profile-privacy-and-leaving) · [13 When something goes wrong](#13-when-something-goes-wrong) · [14 Notifications](#14-notifications) · [15 Rules every flow follows](#15-rules-every-flow-follows)

## 1. The whole app on one page

```mermaid
flowchart TD
  open([Opens the app]) --> splash[A1 Splash]
  splash -->|new| welcome[A2 Welcome]
  splash -->|signed in| home
  welcome --> lang[A3 Language] --> dob{A4 Birth date}
  dob -->|18 or over| adult[Google or Apple, name, consent, reminders]
  dob -->|11 to 17| teen[Phone code, name, parent confirms]
  dob -->|under 11| stop[F1 Can't continue]
  adult --> pick[A13 Choose a stage]
  pick --> q[Stage questions]
  teen -->|Teen Care, chosen for her| q
  q --> set[A14 All set] --> home[Home for her stage]
  home <--> track[Track]
  home <--> comm[Community]
  home <--> ask[Ask, adults only]
  home <--> prof[Profile]
  prof -->|Change stage| q
  home -->|The app suggests a stage, she confirms| q
```

The idea in one sentence: **her birth date decides how she signs in, her stage decides what Home and Track show, and what she logs decides which state of Home she sees.** Community, Ask and Profile are the same in every stage.

| Tab | Address | What it is for |
|---|---|---|
| Home | `/home` | Where she is today, and the one thing to do now |
| Track | `/track` | What she logged, calendar, averages, tools of her stage |
| Community | `/community` | Posts from the Femi9 team, and private questions to them |
| Ask | `/ask` | AI chat, 10 messages a day. Not shown to under 18s |
| Profile | `/profile` | Stage, details, language, notifications, privacy, help |

## 2. Who may see what

The rules are in one place, `useGuard()` in `src/app/_layout.tsx`. They run on every page change, so a link or a notification can't get around them.

| She is | She asks for | She gets |
|---|---|---|
| Not signed in | Any page except sign-up, legal, help and goodbye | `/welcome` |
| Signed in, App lock on, not unlocked yet | Any page behind sign-in | `/unlock` (E28) |
| Signed in, no stage yet | A tab | `/stage` (A13) |
| In Teen Care | `/ask`, `/planning`, `/pregnancy`, `/baby`, `/menopause`, `/stage`, comments or chat | `/home` |

Teens also never see, inside pages they do share: fertile days, ovulation, pregnancy tests, Shop, offers, stories, "Ask us" on posts, and any sheet about those (`global-sheets.tsx` stops early for them). Their dates are always a range, never one day.

## 3. Opening the app

```mermaid
flowchart TD
  s[A1 Splash, 1.5 seconds] --> a{Signed in?}
  a -->|no| w[A2 Welcome]
  a -->|yes| b{App lock on?}
  b -->|yes| u[E28 Unlock: fingerprint, face or PIN]
  b -->|no| c{Questions unfinished?}
  u -->|right| c
  u -->|wrong| u2[F32 Wrong PIN, tries left]
  u2 -->|5th wrong try, or Forgot PIN| si[A5 Sign in again. The PIN is removed, logs stay]
  c -->|yes| r[A15 Carry on where she stopped]
  c -->|no| d{Has a stage?}
  d -->|yes| h[Home]
  d -->|no| st[A13 Choose your stage]
  r -->|Carry on| q[The question she stopped at]
  r -->|Skip| d
```

App lock asks again each time the app comes back from the background.

## 4. Sign-up, 18 and over

```mermaid
flowchart TD
  A2[A2 Welcome] -->|Get started| A3[A3 Language]
  A2 -->|I already have an account| A5
  A3 --> A4[A4 Birth date]
  A4 -->|18 or over| A5[A5 Sign in]
  A4 -->|under 11, or a future date| F1[F1 Says why. Continue stays off]
  A5 -->|Google| A6[A6 Google's account chooser]
  A5 -->|Apple, iPhone only| ok{Worked?}
  A6 --> ok
  ok -->|no| F2[F2 Didn't finish, try again]
  ok -->|this phone already holds her account| H[Home]
  ok -->|new| A7[A7 Nickname]
  A7 --> A8[A8 Consent, one page]
  A8 -->|reads the terms| A10[A10 Terms and Privacy Policy]
  A8 -->|a needed tick is missing| F8[F8 Scrolls to the ticks]
  A8 -->|both needed ticks: A9| A11[A11 Can we send reminders?]
  A11 -->|Allow| A12[A12 The phone's own question] --> A13
  A11 -->|Not now| A13[A13 Choose your stage]
  A13 --> Q[That stage's questions]
```

| Step | Address | What is saved | Notes |
|---|---|---|---|
| A3 Language | `/language` | `lang` | English, Tamil or Hindi. Only the English words exist so far |
| A4 Birth date | `/birthday` | `profile.dob` | Asked once in the whole app. Age is always worked out from it |
| A5, A6 Sign in | `/sign-in` | nothing yet | Stand-in: any choice works. Android shows only Google |
| A7 Nickname | `/name` | `profile.name` | "Our team only ever sees this name" |
| A8, A9 Consent | `/consent` | `consent.logs`, `terms`, `offers`, `at`, and `signedIn` | Nothing is ticked for her. The third tick (offers) is optional |
| A11, A12 Reminders | `/reminders` | `settings.phonePermission` | On a phone the real question opens. A12 is drawn only in the web preview |
| A13 Stage | `/stage` | nothing yet | Five stages. Teen Care is never offered. The stage is saved after the last question |

**Known gap:** "I already have an account" goes straight to A5. Someone new who taps it is never asked her birth date, so an under 18 could reach the adult app that way. When sign-in is real, send every new account without a birth date to `/birthday`. See [OPEN-POINTS.md](OPEN-POINTS.md).

## 5. Sign-up, 11 to 17

A teen signs in with a phone code, and a parent or guardian confirms with a code on their own phone. The parent's confirmation takes the place of the consent page, and of choosing a stage: she is placed in Teen Care.

```mermaid
flowchart TD
  A20[A20 Birth date, under 18] --> A16[A16 Her mobile number]
  A16 -->|not a real number| F3[F3 Says what is wrong]
  A16 -->|Send code| A17[A17 Type the 6 digit code]
  A17 -->|wrong| F4[F4 Doesn't match, tries left]
  A17 -->|older than 10 minutes| F5[F5 Expired, send a new code]
  A17 -->|3rd wrong try| F6[F6 A short break, 15 minutes]
  F6 -->|Use another number| A16
  A17 -->|right| N[Nickname, same page as A7]
  N --> A18[A18 Parent's name and number]
  A18 -->|her own number again| F7[F7 We need theirs]
  A18 -->|I agree, send the code| A19[A19 Parent: code, and 'I am her parent or legal guardian']
  A19 -->|3rd wrong try| F6b[F6 Short break] -->|Use another number| A18
  A19 -->|I confirm as parent| B7[B7 First teen question]
```

Addresses: `/birthday`, `/teen/number`, `/teen/code`, `/name`, `/teen/parent`, `/teen/parent-code`, `/teen/locked`. A19 saves `signedIn`, `stage: 'teen'`, the consents and `consent.parentAt`; offers stay off. She skips the reminders page, so the phone's notification question is not asked in this flow.

Practice codes until SMS is connected: any 6 digits work, `000000` is wrong, `999999` has expired.

**Known gap:** after logging out, a teen can't get back in. "I already have an account" offers only Google and Apple, and the board has no page for this.

## 6. Stage questions

One question per screen, address `/questions/<id>`. The words, choices and order are data in `src/data/questions.ts`; one component draws them all (`src/components/question-screen.tsx`).

- **Next** saves the answer and moves on. The link under it is the one way out ("I'm not sure", "Prefer not to say") and saves `null`.
- Every answer is saved at once. If she closes the app, A15 offers to carry on.
- **Her stage changes only after the last question.** Stopping halfway changes nothing.
- `finishQuestions()` in `src/state/actions.ts` turns answers into data: a period, a due date or a baby.

| Stage | Questions, in order (code: id) | After the last one |
|---|---|---|
| Teen Care | B7 `teen-last`, B8 `teen-cycle`, B9 `teen-length`, B10 `teen-flow`, B11 `teen-problems` | A14 All set, then Home D1 |
| Women's Wellness | B1 `your-day`, B2 `last-period`, B3 `cycle-length`, B4 `period-length`, B5 `diet`, B6 `goals` | A14, then Home C2 |
| Planning for Pregnancy | B13 `plan-last`, B14 `plan-cycle`, B15 `plan-time`, B16 `plan-health` | A14, then Home D8 |
| Pregnancy Care | B17 `preg-confirm`, B18 `preg-date`, B20 `preg-first`, B21 `preg-health`, B22 `preg-babies` | A14, then Home D14 |
| Motherhood and Baby | Baby: B23 `baby-birth`, B24 `baby-chart`, B25 `baby-early`, B26 `baby-size`, B27 `baby-vaccines`. Her: B28 `mum-delivery`, B29 `mum-feeding`, B30 `mum-periods`, B31 `mum-health`, B32 `mum-plans` | A14, then Home D27 |
| Menopause Care | B34 `meno-last`, B36 `meno-changes`, B37 `meno-flashes`, B38 `meno-hormones`, B39 `meno-surgery` | Her result, D49, D50 or D51, then Home D44 |

B12, B19, B33 and B35 were removed on purpose. Don't reuse the codes.

Three answers change the path:

```mermaid
flowchart LR
  B6[B6 What would help you most?] -->|picks 'Plan a pregnancy'| D56[D56 Planning a pregnancy?]
  D56 -->|Move| B13[B13 Planning questions]
  D56 -->|Not now| H[Home, Women's Wellness]
  B17[B17 Has a doctor confirmed?] -->|Not yet| SD[See a doctor first]
  SD -->|has a stage already| H2[Home, stage unchanged]
  SD -->|has none| A13[A13 Choose another stage]
  B39[B39 Last menopause question] --> R{checkStage}
  R --> D49[D49 Likely close to menopause]
  R --> D50[D50 Likely reached menopause]
  R --> D51[D51 Not clear yet]
```

Good to know: "Add my due date", "Add my baby" and "Check my stage again" open one of these questions, and then run on to the end of that stage's list.

Some answers are saved but nothing reads them yet: `teen-flow`, `teen-problems`, `plan-time`, `plan-health`, `preg-first`, `preg-health`, `preg-babies` and all five `mum-*`. `your-day` and `diet` can only be edited in My details. They are there for tips and content from the server.

## 7. Every day: logging and the cycle

This is Women's Wellness; Teen Care and Planning share its parts.

### Which Home she sees
`src/components/home/wellness-home.tsx` checks in this order:

```mermaid
flowchart TD
  a{Any period logged?} -->|no| n[Asks: When was your last period? No drawing]
  a -->|yes| b{7 days late or more?}
  b -->|yes| C4[C4 Period late: started, or I took a test]
  b -->|no| c{On her period?}
  c -->|yes| C3[C3 Period day 2: My period ended]
  c -->|no| d{3 finished cycles?}
  d -->|no| C2[C2 First estimate]
  d -->|yes, 7 days apart or less, each 21 to 35| C1[C1 Phase, fertile days, next period]
  d -->|yes, but they vary| C5[C5 A range of dates, no fertile days]
```

On every one of these: the curved day row (a past day opens C17, today opens Track, a coming day opens the calendar), the ring (opens Track), Shop at the top (C25, then the website), and usually one food tip (opens its article, C21). After 3 cycles Home also shows articles for her stage; "See all" opens C22, and Save in an article keeps it in C23, under Profile.

### Logging a day

```mermaid
flowchart TD
  H[Home or Track] -->|Log today| C6[C6 Flow, symptoms, mood]
  C13[C13 Calendar] -->|taps today| C6
  C13 -->|taps a past day| C17
  C6 -->|More| C7[C7 All symptoms and a note] -->|Done| C6
  C6 -->|Save| t{New symptom with a tip?}
  t -->|yes| C9[C9 A short tip] -->|Read more| C21[C21 Article]
  C9 -->|Got it| C8
  t -->|no| C8[C8 'Saved for today', with Undo]
  C16[C16 History] --> C17[C17 Change a day]
  C17 -->|Delete this log| C18[C18 Are you sure?]
```

**The one rule that connects logs and periods** is in `saveDay()`: if she logs flow and there is no period near that date, a period starts there. Always save a day through `saveDay()`.

### Period started and ended
- **My period started** opens C10: Today, Yesterday, or "Another day" (`/period-date`, no drawing). The same period entered twice within 10 days moves the date instead of adding another.
- **My period ended** opens C11 (D3 for a teen): Today or Yesterday. "Not yet" closes it.
- Both show a message with Undo, and Home changes state at once.

### Period late

```mermaid
flowchart LR
  C4[C4 Late] -->|My period started| C10[C10 When did it start?]
  C4 -->|I took a test| D11[D11 What did it show?]
  C4 --> C24[C24 When to see a doctor]
  C4 -->|40 or over and 2 missed| D58[D58 Menopause Care?]
  D11 -->|Positive| D12[D12 Test is positive] -->|Move to Pregnancy Care| B17[B17 Pregnancy questions]
  D11 -->|Negative| D13[D13 Not this time] --> H[Home]
  D11 -->|Not sure| S['You can test again in a day or two']
```

### Track
Three views at the top: **Today** C12 (`/track`), **Calendar** C13 (`/track/calendar`), **Insights** C14 (`/track/insights`).

- C12: Log today, period started or ended, what she logged yesterday, History (C16), Activity summary (C19), When to see a doctor (C24).
- C14 needs 3 finished cycles; before that F22 shows "1 of 3 cycles logged". "Hide an unusual cycle" (C15) leaves one out of the averages, and can bring it back.
- C19 Activity summary: choose 1, 3 or 6 months and what goes in, then C20 shows the page, to share or save as a PDF. It is made on the phone. F20 shows if it couldn't be saved.

### How dates are worked out
All in `src/lib/cycle.ts`, with every number in `src/data/limits.ts`.
- Next period = start of the last one + her average (last 6 cycles). Before 3 cycles: her own answer, or 28 days.
- Ovulation = next period minus 14 days. Fertile days = 5 before to 1 after.
- Fertile days show only when 3 cycles are logged, they are steady, and she is not a teen. Planning also trusts a regular answer from the questions, so that stage is useful from day one.
- Anything predicted is drawn dashed or outlined, and says "likely".

## 8. The six stages

### Teen Care
```mermaid
flowchart LR
  D1[D1 Home: may start in 3 to 6 days] -->|My period started| C10[C10 When did it start?]
  D1 -->|3 days before| G[Get ready checklist, on Home]
  D2[D2 Home on a period day] -->|My period ended| D3[D3 Did it end?]
  D2 -->|Log flow and problems| D4[D4 How is today?]
  D7[D7 Track] --> D5[D5 Calendar]
  D7 --> D59[D59 Insights]
  D6[D6 Community: like and share]
  D60[D60 Profile, no Change stage]
```
When she turns 18, "You're 18 now" appears on Home and opens D55. If she says not now, it doesn't come back. She stays in Teen Care until she moves.

### Women's Wellness
Section 7.

### Planning for Pregnancy
- D8 Home: "Fertile day 3 of 7", or when the window starts, or how late her period is. The main button follows: Log ovulation test (D9), My period started, My period ended, or I took a test (D11).
- Track is C12 with D10 as its calendar.
- Always says "This is not a birth control method".

### Pregnancy Care
```mermaid
flowchart LR
  D14[D14 Home: week by week] --> D19[D19 Kick counter: Start] --> D20[D20 Tap for each kick] -->|Stop and save| D21[D21 Kick history]
  D14 --> D23[D23 Contraction timer] <--> D24[D24 Running]
  D14 --> D25[D25 Add scan] -->|due date on the report| D14
  D14 -->|from week 28, once a day| D22[D22 Has your baby moved as usual?]
  D22 -->|Less than usual| D18[D18 Danger signs, call 112]
  D14 -->|My baby is born| D26[D26 When was the baby born?] --> B23[B23 Baby questions]
  D15[D15 Track] --> D16[D16 Weight, blood pressure, symptoms]
  D16 -->|140 over 90 or higher| D17[D17 This reading is high, call your doctor]
  D16 -->|normal| D15
  D15 --> D18
```
- Due date = last period + 280 days, or the doctor's date. A scan date replaces it.
- With no due date, Home asks for it.
- No page asks for, shows or guesses the baby's sex.

### Motherhood and Baby
```mermaid
flowchart LR
  D27[D27 Home: baby's age] -->|Log for baby| L[D29 Sleep, D30 Feeding, D31 Diapers, D32 Crying]
  D27 --> D35[D35 Vaccines, D37 when overdue] --> D36[D36 Mark as given]
  D27 --> D33[D33 Growth on WHO curves] --> D34[D34 Add growth entry]
  D34 -->|weight looks wrong| F29[F29 Did you mean 7.6? Never blocks]
  D27 --> D40[D40 Your recovery] --> D41
  D27 -->|weeks 2 and 6| D41[D41 Mood check, 3 questions]
  D41 -->|any 'Most days' or 'Nearly every day'| D42[D42 Please talk to your doctor, helpline]
  D27 -->|weeks 5 and 6| D43[D43 Your own check-up]
  D27 --> D39[D39 Your children] --> B23[B23 Add another baby]
  D27 -->|Find your diaper size| C25[C25 Leaving the app] --> lumi[lumi9.com]
  D28[D28 Track, baby or You] --> D38[D38 Milestones]
  D28 --> D33
  D28 --> D35
  D27 -->|baby is 3| D57[D57 What to follow next]
```
- Growth uses corrected age until 2 years for a baby born early.
- D39 switches the whole app to the child she taps. Track has a switch between the baby and "You".
- With no baby added, Home and the baby pages ask for one.

### Menopause Care
```mermaid
flowchart TD
  D44[D44 Home is the check-in: 7 symptoms, how much it affected her day] -->|More symptoms| D45[D45 Full list]
  D44 -->|Log bleeding| D46[D46 How much?]
  D46 -->|12 months or more since the last| D47[D47 Please contact a doctor]
  D47 -->|Make my summary| C19[C19 Activity summary]
  D48[D48 Track: this month] --> R[D49, D50 or D51 Stage result] -->|Check my stage again| B34[B34 First menopause question]
  D48 --> D52[D52 Sleep wind-down, 5 minutes]
```
- The result rules are in `src/lib/menopause.ts`: hormones or surgery give "Not clear yet"; over a year without a period at 40 or over gives "Likely reached menopause"; changes, missed periods or hot flashes at 40 or over give "Likely close to menopause".
- D47 always shows after that bleeding. She can't switch it off.

## 9. Changing stage

She can change it herself (Profile > Change stage), and the app suggests a change at key moments. **She always confirms, and her history always stays.**

```mermaid
flowchart LR
  T[Teen Care] -->|18: D55| W[Women's Wellness]
  W -->|wants a baby: D56| P[Planning]
  W -->|positive test: D12| G[Pregnancy]
  P -->|positive test: D12| G
  G -->|baby born: D26| M[Motherhood and Baby]
  M -->|baby is 3: D57| W
  W -->|40 or over, 2 missed: D58| N[Menopause]
```

By hand: D53 (`/stage/change`), pick a stage, D54 confirms and says how many questions follow, then that stage's questions. A mother who already has a baby here is not asked again and goes straight Home. All moves go through `moveTo()` in `src/components/stages/moves.ts`. Teens can't change stage by hand, and a birth date in My details can't move anyone across 18.

## 10. Community

Only the Femi9 team posts. Nobody ever sees another woman's words.

```mermaid
flowchart LR
  E1[E1 Feed] --> E2[E2 Story, 8 seconds each]
  E2 -->|gone after 24 hours| F27[F27 This story has ended]
  E1 --> E3[E3 Post with pictures]
  E1 --> E4[E4 Post with a video]
  E1 -->|Share| E5[E5 Title and app link only]
  E1 -->|Ask us, first time| E6[E6 Your comment is private] --> E7
  E1 -->|Ask us| E7[E7 Write a question]
  E7 -->|phone number or link| F30[F30 Please take it out]
  E7 -->|over 500 letters| F31[F31 Too long]
  E7 -->|Send| E8[E8 Sent, automatic thank you]
  E7 -->|urgent words| E11[E11 Call button comes first]
  E8 --> E9[E9 Chat with the team]
  E9 -->|2 replies without an answer| E10[E10 Wait for our team]
  E9 -->|Delete| E12[E12 Are you sure?]
```
Teens (D6) can like and share one feed made for them. No stories and no "Ask us". Self-harm words show the helpline, other urgent words show 112. The word lists are in `src/lib/validate.ts`, in English only.

## 11. Ask

```mermaid
flowchart TD
  tab[Ask tab] -->|first time| E13[E13 About AI chat: I understand]
  E13 --> E14[E14 Three ideas to start]
  E13 -->|closes it| H[Home]
  E14 -->|sends| u{Urgent words?}
  u -->|yes, checked on the phone| E17[E17 Go to the hospital now, call button]
  u -->|no| E15[E15 Writing, with Stop] --> E16[E16 Answer, and when to see a doctor]
  E15 -->|no answer| F19[F19 Try again, not counted]
  E16 -->|10th message| E18[E18 Come back tomorrow]
```
Chats are deleted from Profile > Privacy (E19). Answers are samples until the server is connected.

## 12. Profile, privacy and leaving

```mermaid
flowchart LR
  E20[E20 Profile] --> D53[D53 Change stage]
  E20 --> E21[E21 My details]
  E20 --> C23[C23 Saved]
  E20 --> E22[E22 Language]
  E20 --> E23[E23 Notifications] --> E24[E24 Tip time]
  E23 --> E25[E25 Quiet hours]
  E20 --> E26[E26 Privacy and security]
  E20 --> E35[E35 Help and contact] --> A10[A10 Terms, Privacy Policy]
  E20 --> E36[E36 Log out?] --> A2[A2 Welcome]
  E26 -->|App lock on| E27[E27 Choose a PIN] --> E37[E37 Type it again] --> E26
  E26 --> E29[E29 Download my information] --> E30[E30 File is ready]
  E26 -->|Delete my AI chats| E19[E19 Delete all?]
  E26 --> E31[E31 Withdraw consent] --> E34
  E26 --> E32[E32 Delete my account] --> E33[E33 For good?] --> E34[E34 Account closed] --> A2
```
Logging out keeps her logs on the phone. Withdrawing consent and deleting the account both clear the phone.

## 13. When something goes wrong

| Code | When | Today |
|---|---|---|
| F1 to F8 | Sign-up mistakes, sections 4 and 5 | Works |
| F9, F10 | First load, grey shapes | Waits for the server: `useFirstLoad()` always says no |
| F11 | Home without internet | Works. Logging goes on |
| F12 | Community without internet | Works |
| F13 | Saved while offline | Works. The sending itself waits for the server |
| F14 | The phone couldn't save | Works, with Try again |
| F15 to F18 | Server error, maintenance, update needed, signed out for safety | Pages at `/status/<server, maintenance, update, session>`. The server's answers must open them. If a page crashes she sees F15's words |
| F19 | Ask got no answer | Works |
| F20 | The PDF couldn't be made | Works |
| F21 to F26 | Nothing there yet: history, insights, saved, community, kicks, growth | Works. F24 waits for the server |
| F27 to F31 | Story over, odd date, odd weight, number in a comment, comment too long | Works |
| F32 | Wrong PIN | Works |
| F33 | Notifications are off in the phone's settings | Works |

## 14. Notifications

C26 shows them on the lock screen. There are only three kinds, at most one of each a day, and none in her quiet hours (10 pm to 8 am unless she changes them).

| Says | Opens |
|---|---|
| "Your daily tip is ready" | `/home` |
| "You have a new update" | `/track` |
| "New post from FL9", "You have a new reply" | `/community`, or her chat |

The words period, pad, pregnancy or any symptom never appear. A push may open any address, including a sheet such as `/home?sheet=log`. Sending them is server work.

## 15. Rules every flow follows

- One main button per page, always at the same height, so her thumb doesn't move. One way out, as a link under it.
- Never ask the same thing twice. Her birth date, name and phone are asked at sign-up only.
- A flow that ends uses `resetTo()`, so Back can't walk into it again. Back inside a page goes to its parent (`goUp`).
- Sheets are for quick answers and are part of the address. Android's Back closes the sheet first.
- Everything she saves shows a message, with Undo where it can be undone. Deleting asks once, in plain words.
- Nothing blocks a real reading: the app asks "Did you mean 7.6?", and she can keep her number.
- Signs of danger never depend on the internet: D17, D18, D42, D47 and E17 are decided on the phone. E11 is too, but only after the comment is sent, so without internet it doesn't show yet.

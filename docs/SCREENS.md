# Every screen

All 211 drawings: code, what it is, its address, the page that draws it, and the sample woman it opens with. The picture is `docs/drawings/<code>.webp`. The source of this list is `src/dev/frames/`; the flow between screens is in [FLOW.md](FLOW.md).

Open one in a development build with `?frame=<code>`, or pick it from `/screens`. Several codes often share one page: they are the same page in another state. Sheets that open over many pages (`?sheet=log` and so on) are in `src/components/sheets/`, and Home is one file per stage in `src/components/home/`.

## A: Sign-up (20)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [A1](drawings/A1.webp) | Splash | `/` | `app/index.tsx` | New user |
| [A2](drawings/A2.webp) | Welcome | `/welcome` | `app/welcome.tsx` | New user |
| [A3](drawings/A3.webp) | Pick language | `/language` | `app/language.tsx` | New user |
| [A4](drawings/A4.webp) | Date of birth | `/birthday` | `app/birthday.tsx` | New user |
| [A5](drawings/A5.webp) | Sign in, 18 and over | `/sign-in` | `app/sign-in.tsx` | New user |
| [A6](drawings/A6.webp) | Google account chooser | `/sign-in?sheet=google` | `app/sign-in.tsx` | New user |
| [A7](drawings/A7.webp) | Her nickname | `/name` | `app/name.tsx` | New user |
| [A8](drawings/A8.webp) | Consent, one page | `/consent` | `app/consent.tsx` | New user |
| [A9](drawings/A9.webp) | Consent, ready to continue | `/consent` | `app/consent.tsx` | New user |
| [A10](drawings/A10.webp) | Terms and Privacy Policy | `/legal` | `app/legal.tsx` | New user |
| [A11](drawings/A11.webp) | Notifications request | `/reminders` | `app/reminders.tsx` | New user |
| [A12](drawings/A12.webp) | Phone’s own permission pop-up | `/reminders?sheet=permission` | `app/reminders.tsx` | New user |
| [A13](drawings/A13.webp) | Choose your stage | `/stage` | `app/stage.tsx` | New user |
| [A14](drawings/A14.webp) | All set | `/all-set` | `app/all-set.tsx` | Priya, Women’s Wellness |
| [A15](drawings/A15.webp) | Pick up where she left off | `/resume` | `app/resume.tsx` | Priya, Women’s Wellness |
| [A16](drawings/A16.webp) | Teen sign-up: enter her number | `/teen/number` | `app/teen/number.tsx` | New user |
| [A17](drawings/A17.webp) | Teen sign-up: her number | `/teen/code` | `app/teen/code.tsx` | New user |
| [A18](drawings/A18.webp) | Teen sign-up: her parent | `/teen/parent` | `app/teen/parent.tsx` | New user |
| [A19](drawings/A19.webp) | Teen sign-up: parent confirms | `/teen/parent-code` | `app/teen/parent-code.tsx` | New user |
| [A20](drawings/A20.webp) | Date of birth, under 18 | `/birthday` | `app/birthday.tsx` | New user |

## B: Stage questions (35)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [B1](drawings/B1.webp) | Stage question: your day | `/questions/your-day` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B2](drawings/B2.webp) | Stage question: last period | `/questions/last-period` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B3](drawings/B3.webp) | Cycle length | `/questions/cycle-length` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B4](drawings/B4.webp) | Period length | `/questions/period-length` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B5](drawings/B5.webp) | Diet | `/questions/diet` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B6](drawings/B6.webp) | What she wants | `/questions/goals` | `app/questions/[id].tsx` | Priya, Women’s Wellness |
| [B7](drawings/B7.webp) | Last period | `/questions/teen-last` | `app/questions/[id].tsx` | Meera, Teen Care |
| [B8](drawings/B8.webp) | Cycle length | `/questions/teen-cycle` | `app/questions/[id].tsx` | Meera, Teen Care |
| [B9](drawings/B9.webp) | Period length | `/questions/teen-length` | `app/questions/[id].tsx` | Meera, Teen Care |
| [B10](drawings/B10.webp) | Flow | `/questions/teen-flow` | `app/questions/[id].tsx` | Meera, Teen Care |
| [B11](drawings/B11.webp) | Period problems | `/questions/teen-problems` | `app/questions/[id].tsx` | Meera, Teen Care |
| [B13](drawings/B13.webp) | Last period | `/questions/plan-last` | `app/questions/[id].tsx` | Divya, Planning |
| [B14](drawings/B14.webp) | Cycle length | `/questions/plan-cycle` | `app/questions/[id].tsx` | Divya, Planning |
| [B15](drawings/B15.webp) | How long trying | `/questions/plan-time` | `app/questions/[id].tsx` | Divya, Planning |
| [B16](drawings/B16.webp) | Known conditions | `/questions/plan-health` | `app/questions/[id].tsx` | Divya, Planning |
| [B17](drawings/B17.webp) | Doctor confirmed | `/questions/preg-confirm` | `app/questions/[id].tsx` | Meena, Pregnancy |
| [B18](drawings/B18.webp) | Due date | `/questions/preg-date` | `app/questions/[id].tsx` | Meena, Pregnancy |
| [B20](drawings/B20.webp) | First pregnancy | `/questions/preg-first` | `app/questions/[id].tsx` | Meena, Pregnancy |
| [B21](drawings/B21.webp) | Health conditions | `/questions/preg-health` | `app/questions/[id].tsx` | Meena, Pregnancy |
| [B22](drawings/B22.webp) | One baby or twins | `/questions/preg-babies` | `app/questions/[id].tsx` | Meena, Pregnancy |
| [B23](drawings/B23.webp) | Name and birth date | `/questions/baby-birth` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B24](drawings/B24.webp) | Growth chart | `/questions/baby-chart` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B25](drawings/B25.webp) | Born early | `/questions/baby-early` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B26](drawings/B26.webp) | Birth size | `/questions/baby-size` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B27](drawings/B27.webp) | Vaccines given | `/questions/baby-vaccines` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B28](drawings/B28.webp) | Delivery type | `/questions/mum-delivery` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B29](drawings/B29.webp) | Feeding | `/questions/mum-feeding` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B30](drawings/B30.webp) | Periods back | `/questions/mum-periods` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B31](drawings/B31.webp) | Health concerns | `/questions/mum-health` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B32](drawings/B32.webp) | Another baby | `/questions/mum-plans` | `app/questions/[id].tsx` | Kavya, Motherhood |
| [B34](drawings/B34.webp) | Last period | `/questions/meno-last` | `app/questions/[id].tsx` | Lakshmi, Menopause |
| [B36](drawings/B36.webp) | Recent changes | `/questions/meno-changes` | `app/questions/[id].tsx` | Lakshmi, Menopause |
| [B37](drawings/B37.webp) | Hot flashes | `/questions/meno-flashes` | `app/questions/[id].tsx` | Lakshmi, Menopause |
| [B38](drawings/B38.webp) | Hormones | `/questions/meno-hormones` | `app/questions/[id].tsx` | Lakshmi, Menopause |
| [B39](drawings/B39.webp) | Surgery | `/questions/meno-surgery` | `app/questions/[id].tsx` | Lakshmi, Menopause |

## C: Every day (26)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [C1](drawings/C1.webp) | Home | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C2](drawings/C2.webp) | Home, first week | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C3](drawings/C3.webp) | Home, on her period | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C4](drawings/C4.webp) | Home, period late | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C5](drawings/C5.webp) | Home, cycle varies | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C6](drawings/C6.webp) | Log today | `/home?sheet=log` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C7](drawings/C7.webp) | All symptoms | `/home?sheet=symptoms` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C8](drawings/C8.webp) | Saved for today | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C9](drawings/C9.webp) | Tip after a log | `/home?sheet=log-tip&for=Tired` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C10](drawings/C10.webp) | Period started | `/home?sheet=period-start` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C11](drawings/C11.webp) | Period ended | `/home?sheet=period-end` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C12](drawings/C12.webp) | Track, today | `/track` | `app/(tabs)/track.tsx` | Priya, Women’s Wellness |
| [C13](drawings/C13.webp) | Calendar | `/track/calendar` | `app/track/calendar.tsx` | Priya, Women’s Wellness |
| [C14](drawings/C14.webp) | Insights | `/track/insights` | `app/track/insights.tsx` | Priya, Women’s Wellness |
| [C15](drawings/C15.webp) | Hide an unusual cycle | `/track/insights?sheet=hide` | `app/track/insights.tsx` | Priya, Women’s Wellness |
| [C16](drawings/C16.webp) | History | `/history` | `app/history.tsx` | Priya, Women’s Wellness |
| [C17](drawings/C17.webp) | Change a day | `/day?date=2026-12-13` | `app/day.tsx` | Priya, Women’s Wellness |
| [C18](drawings/C18.webp) | Delete a log | `/day?date=2026-12-13&sheet=delete` | `app/day.tsx` | Priya, Women’s Wellness |
| [C19](drawings/C19.webp) | Activity summary | `/summary` | `app/summary/index.tsx` | Priya, Women’s Wellness |
| [C20](drawings/C20.webp) | Summary is ready | `/summary/preview` | `app/summary/preview.tsx` | Priya, Women’s Wellness |
| [C21](drawings/C21.webp) | Article | `/articles/iron` | `app/articles/[id].tsx` | Priya, Women’s Wellness |
| [C22](drawings/C22.webp) | All articles | `/articles` | `app/articles/index.tsx` | Priya, Women’s Wellness |
| [C23](drawings/C23.webp) | Saved | `/saved` | `app/saved.tsx` | Priya, Women’s Wellness |
| [C24](drawings/C24.webp) | When to see a doctor | `/doctor` | `app/doctor.tsx` | Priya, Women’s Wellness |
| [C25](drawings/C25.webp) | Leaving for the website | `/home?sheet=leaving` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [C26](drawings/C26.webp) | Lock screen messages | `/lock-screen` | `app/lock-screen.tsx` | Priya, Women’s Wellness |

## D: Life stages (60)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [D1](drawings/D1.webp) | Teen Care: home | `/home` | `app/(tabs)/home.tsx` | Meera, Teen Care |
| [D2](drawings/D2.webp) | Teen home, on a period day | `/home` | `app/(tabs)/home.tsx` | Meera, Teen Care |
| [D3](drawings/D3.webp) | Teen: period ended | `/home?sheet=period-end` | `app/(tabs)/home.tsx` | Meera, Teen Care |
| [D4](drawings/D4.webp) | Teen: log today | `/home?sheet=log` | `app/(tabs)/home.tsx` | Meera, Teen Care |
| [D5](drawings/D5.webp) | Teen: calendar | `/track/calendar` | `app/track/calendar.tsx` | Meera, Teen Care |
| [D6](drawings/D6.webp) | Teen: community | `/community` | `app/(tabs)/community.tsx` | Meera, Teen Care |
| [D7](drawings/D7.webp) | Teen: track | `/track` | `app/(tabs)/track.tsx` | Meera, Teen Care |
| [D8](drawings/D8.webp) | Planning for Pregnancy: home | `/home` | `app/(tabs)/home.tsx` | Divya, Planning |
| [D9](drawings/D9.webp) | Log ovulation test | `/home?sheet=ovulation-test` | `app/(tabs)/home.tsx` | Divya, Planning |
| [D10](drawings/D10.webp) | Planning: calendar | `/track/calendar` | `app/track/calendar.tsx` | Divya, Planning |
| [D11](drawings/D11.webp) | Pregnancy test result | `/home?sheet=pregnancy-test` | `app/(tabs)/home.tsx` | Divya, Planning |
| [D12](drawings/D12.webp) | Test is positive | `/planning/positive` | `app/planning/positive.tsx` | Divya, Planning |
| [D13](drawings/D13.webp) | Test is negative | `/planning/negative` | `app/planning/negative.tsx` | Divya, Planning |
| [D14](drawings/D14.webp) | Pregnancy Care: home | `/home` | `app/(tabs)/home.tsx` | Meena, Pregnancy |
| [D15](drawings/D15.webp) | Pregnancy: track | `/track` | `app/(tabs)/track.tsx` | Meena, Pregnancy |
| [D16](drawings/D16.webp) | Pregnancy: log today | `/pregnancy/log` | `app/pregnancy/log.tsx` | Meena, Pregnancy |
| [D17](drawings/D17.webp) | High blood pressure alert | `/track?sheet=high-bp` | `app/(tabs)/track.tsx` | Meena, Pregnancy |
| [D18](drawings/D18.webp) | Pregnancy: danger signs | `/pregnancy/doctor` | `app/pregnancy/doctor.tsx` | Meena, Pregnancy |
| [D19](drawings/D19.webp) | Kick counter: start | `/pregnancy/kicks` | `app/pregnancy/kicks.tsx` | Meena, Pregnancy |
| [D20](drawings/D20.webp) | Kick counter | `/pregnancy/kicks` | `app/pregnancy/kicks.tsx` | Meena, Pregnancy |
| [D21](drawings/D21.webp) | Kick counter: history | `/pregnancy/kick-history` | `app/pregnancy/kick-history.tsx` | Meena, Pregnancy |
| [D22](drawings/D22.webp) | Daily movement check, from week 28 | `/pregnancy/kicks?sheet=movement` | `app/pregnancy/kicks.tsx` | Meena, Pregnancy |
| [D23](drawings/D23.webp) | Contraction timer: start | `/pregnancy/contractions` | `app/pregnancy/contractions.tsx` | Meena, Pregnancy |
| [D24](drawings/D24.webp) | Contraction timer | `/pregnancy/contractions` | `app/pregnancy/contractions.tsx` | Meena, Pregnancy |
| [D25](drawings/D25.webp) | Add scan | `/pregnancy/scan` | `app/pregnancy/scan.tsx` | Meena, Pregnancy |
| [D26](drawings/D26.webp) | My baby is born | `/pregnancy/born` | `app/pregnancy/born.tsx` | Meena, Pregnancy |
| [D27](drawings/D27.webp) | Motherhood and Baby: home | `/home` | `app/(tabs)/home.tsx` | Kavya, Motherhood |
| [D28](drawings/D28.webp) | Motherhood: track | `/track` | `app/(tabs)/track.tsx` | Kavya, Motherhood |
| [D29](drawings/D29.webp) | Log sleep | `/home?sheet=sleep` | `app/(tabs)/home.tsx` | Kavya, Motherhood |
| [D30](drawings/D30.webp) | Log feeding | `/home?sheet=feed` | `app/(tabs)/home.tsx` | Kavya, Motherhood |
| [D31](drawings/D31.webp) | Log a diaper | `/home?sheet=diaper` | `app/(tabs)/home.tsx` | Kavya, Motherhood |
| [D32](drawings/D32.webp) | Log crying | `/home?sheet=cry` | `app/(tabs)/home.tsx` | Kavya, Motherhood |
| [D33](drawings/D33.webp) | Baby: growth | `/baby/growth` | `app/baby/growth.tsx` | Kavya, Motherhood |
| [D34](drawings/D34.webp) | Add growth entry | `/baby/growth-add` | `app/baby/growth-add.tsx` | Kavya, Motherhood |
| [D35](drawings/D35.webp) | Baby: vaccines | `/baby/vaccines` | `app/baby/vaccines.tsx` | Kavya, Motherhood |
| [D36](drawings/D36.webp) | Mark a vaccine as given | `/baby/vaccines?sheet=given&vaccine=flu2` | `app/baby/vaccines.tsx` | Kavya, Motherhood |
| [D37](drawings/D37.webp) | Vaccines, one overdue | `/baby/vaccines` | `app/baby/vaccines.tsx` | Kavya, Motherhood |
| [D38](drawings/D38.webp) | Milestones | `/baby/milestones` | `app/baby/milestones.tsx` | Kavya, Motherhood |
| [D39](drawings/D39.webp) | Baby profiles | `/baby/profiles` | `app/baby/profiles.tsx` | Kavya, Motherhood |
| [D40](drawings/D40.webp) | Mother’s recovery | `/baby/recovery` | `app/baby/recovery.tsx` | Kavya, Motherhood |
| [D41](drawings/D41.webp) | Mood check, weeks 2 and 6 | `/baby/mood` | `app/baby/mood.tsx` | Kavya, Motherhood |
| [D42](drawings/D42.webp) | Mood check: please talk to someone | `/baby/mood-low` | `app/baby/mood-low.tsx` | Kavya, Motherhood |
| [D43](drawings/D43.webp) | Six week check-up reminder | `/baby/checkup` | `app/baby/checkup.tsx` | Kavya, Motherhood |
| [D44](drawings/D44.webp) | Menopause Care: check-in | `/home` | `app/(tabs)/home.tsx` | Lakshmi, Menopause |
| [D45](drawings/D45.webp) | All symptoms | `/home?sheet=meno-more` | `app/(tabs)/home.tsx` | Lakshmi, Menopause |
| [D46](drawings/D46.webp) | Log bleeding | `/home?sheet=bleeding` | `app/(tabs)/home.tsx` | Lakshmi, Menopause |
| [D47](drawings/D47.webp) | Bleeding after 12 months | `/menopause/doctor` | `app/menopause/doctor.tsx` | Lakshmi, Menopause |
| [D48](drawings/D48.webp) | Menopause: track | `/track` | `app/(tabs)/track.tsx` | Lakshmi, Menopause |
| [D49](drawings/D49.webp) | Check my stage: result | `/menopause/result` | `app/menopause/result.tsx` | Lakshmi, Menopause |
| [D50](drawings/D50.webp) | Check my stage: menopause | `/menopause/result` | `app/menopause/result.tsx` | Lakshmi, Menopause |
| [D51](drawings/D51.webp) | Check my stage: unclear | `/menopause/result` | `app/menopause/result.tsx` | Lakshmi, Menopause |
| [D52](drawings/D52.webp) | Sleep wind-down | `/menopause/wind-down` | `app/menopause/wind-down.tsx` | Lakshmi, Menopause |
| [D53](drawings/D53.webp) | Change stage | `/stage/change` | `app/stage/change.tsx` | Priya, Women’s Wellness |
| [D54](drawings/D54.webp) | Confirm the change | `/stage/change?sheet=confirm` | `app/stage/change.tsx` | Priya, Women’s Wellness |
| [D55](drawings/D55.webp) | Suggestion: she turns 18 | `/suggest/adult` | `app/suggest/[id].tsx` | Meera, Teen Care |
| [D56](drawings/D56.webp) | Suggestion: she wants a baby | `/suggest/planning` | `app/suggest/[id].tsx` | Priya, Women’s Wellness |
| [D57](drawings/D57.webp) | Suggestion: baby turns 3 | `/suggest/after-3` | `app/suggest/[id].tsx` | Kavya, Motherhood |
| [D58](drawings/D58.webp) | Suggestion: 40+ with changes | `/suggest/menopause` | `app/suggest/[id].tsx` | Priya, Women’s Wellness |
| [D59](drawings/D59.webp) | Teen: insights | `/track/insights` | `app/track/insights.tsx` | Meera, Teen Care |
| [D60](drawings/D60.webp) | Teen: profile | `/profile` | `app/(tabs)/profile.tsx` | Meera, Teen Care |

## E: Community, Ask, Profile (37)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [E1](drawings/E1.webp) | Community | `/community` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [E2](drawings/E2.webp) | Story | `/community/story/sleep` | `app/community/story/[id].tsx` | Priya, Women’s Wellness |
| [E3](drawings/E3.webp) | Post with pictures | `/community/post/fibre` | `app/community/post/[id].tsx` | Priya, Women’s Wellness |
| [E4](drawings/E4.webp) | Post with a video | `/community/post/stretch` | `app/community/post/[id].tsx` | Priya, Women’s Wellness |
| [E5](drawings/E5.webp) | Share a post | `/community?sheet=share&post=private` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [E6](drawings/E6.webp) | Your comment is private | `/community?sheet=comment-consent&post=breakfast` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [E7](drawings/E7.webp) | New comment | `/community/comment/breakfast` | `app/community/comment/[id].tsx` | Priya, Women’s Wellness |
| [E8](drawings/E8.webp) | Comment sent | `/community/chat/breakfast` | `app/community/chat/[id].tsx` | Priya, Women’s Wellness |
| [E9](drawings/E9.webp) | Private chat with the team | `/community/chat/breakfast` | `app/community/chat/[id].tsx` | Priya, Women’s Wellness |
| [E10](drawings/E10.webp) | Two replies sent | `/community/chat/breakfast` | `app/community/chat/[id].tsx` | Priya, Women’s Wellness |
| [E11](drawings/E11.webp) | Urgent comment | `/community/chat/breakfast` | `app/community/chat/[id].tsx` | Priya, Women’s Wellness |
| [E12](drawings/E12.webp) | Delete a comment | `/community/chat/breakfast?sheet=delete` | `app/community/chat/[id].tsx` | Priya, Women’s Wellness |
| [E13](drawings/E13.webp) | About AI chat | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E14](drawings/E14.webp) | Ask, first time | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E15](drawings/E15.webp) | Ask, writing | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E16](drawings/E16.webp) | Ask | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E17](drawings/E17.webp) | Ask, urgent | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E18](drawings/E18.webp) | Ask, today’s limit | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E19](drawings/E19.webp) | Delete all chats | `/ask?sheet=delete-chats` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [E20](drawings/E20.webp) | Profile | `/profile` | `app/(tabs)/profile.tsx` | Priya, Women’s Wellness |
| [E21](drawings/E21.webp) | My details | `/profile/details` | `app/profile/details.tsx` | Priya, Women’s Wellness |
| [E22](drawings/E22.webp) | Language | `/profile/language` | `app/profile/language.tsx` | Priya, Women’s Wellness |
| [E23](drawings/E23.webp) | Notifications | `/profile/notifications` | `app/profile/notifications.tsx` | Priya, Women’s Wellness |
| [E24](drawings/E24.webp) | Daily tip time | `/profile/notifications?sheet=tip-time` | `app/profile/notifications.tsx` | Priya, Women’s Wellness |
| [E25](drawings/E25.webp) | Quiet hours | `/profile/notifications?sheet=quiet` | `app/profile/notifications.tsx` | Priya, Women’s Wellness |
| [E26](drawings/E26.webp) | Privacy and security | `/profile/privacy` | `app/profile/privacy.tsx` | Priya, Women’s Wellness |
| [E27](drawings/E27.webp) | Choose a PIN | `/profile/pin` | `app/profile/pin.tsx` | Priya, Women’s Wellness |
| [E28](drawings/E28.webp) | Unlock | `/unlock` | `app/unlock.tsx` | Priya, Women’s Wellness |
| [E29](drawings/E29.webp) | Download my information | `/profile/download` | `app/profile/download.tsx` | Priya, Women’s Wellness |
| [E30](drawings/E30.webp) | File is ready | `/profile/privacy` | `app/profile/privacy.tsx` | Priya, Women’s Wellness |
| [E31](drawings/E31.webp) | Withdraw consent | `/profile/withdraw` | `app/profile/withdraw.tsx` | Priya, Women’s Wellness |
| [E32](drawings/E32.webp) | Delete my account | `/profile/delete` | `app/profile/delete.tsx` | Priya, Women’s Wellness |
| [E33](drawings/E33.webp) | Delete for good | `/profile/delete?sheet=confirm` | `app/profile/delete.tsx` | Priya, Women’s Wellness |
| [E34](drawings/E34.webp) | Account closed | `/goodbye?name=Priya` | `app/goodbye.tsx` | Priya, Women’s Wellness |
| [E35](drawings/E35.webp) | Help and contact | `/help` | `app/help.tsx` | Priya, Women’s Wellness |
| [E36](drawings/E36.webp) | Log out | `/profile?sheet=logout` | `app/(tabs)/profile.tsx` | Priya, Women’s Wellness |
| [E37](drawings/E37.webp) | Type the PIN again | `/profile/pin` | `app/profile/pin.tsx` | Priya, Women’s Wellness |

## F: Errors, empty and loading (33)

| Code | Screen | Address | Page | Sample |
|---|---|---|---|---|
| [F1](drawings/F1.webp) | Birth date: too young or in the future | `/birthday` | `app/birthday.tsx` | New user |
| [F2](drawings/F2.webp) | Sign-in didn’t work | `/sign-in` | `app/sign-in.tsx` | New user |
| [F3](drawings/F3.webp) | Wrong phone number | `/teen/number` | `app/teen/number.tsx` | New user |
| [F4](drawings/F4.webp) | Wrong code | `/teen/code` | `app/teen/code.tsx` | New user |
| [F5](drawings/F5.webp) | Code expired | `/teen/code` | `app/teen/code.tsx` | New user |
| [F6](drawings/F6.webp) | Too many tries | `/teen/locked` | `app/teen/locked.tsx` | New user |
| [F7](drawings/F7.webp) | Parent’s number is the same as hers | `/teen/parent` | `app/teen/parent.tsx` | New user |
| [F8](drawings/F8.webp) | Needed ticks are missing | `/consent` | `app/consent.tsx` | New user |
| [F9](drawings/F9.webp) | Home, loading | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [F10](drawings/F10.webp) | Community, loading | `/community` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [F11](drawings/F11.webp) | Offline, with saved data | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [F12](drawings/F12.webp) | Offline, nothing to show | `/community` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [F13](drawings/F13.webp) | Log saved offline | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [F14](drawings/F14.webp) | Log could not be saved | `/home` | `app/(tabs)/home.tsx` | Priya, Women’s Wellness |
| [F15](drawings/F15.webp) | Something went wrong | `/status/server` | `app/status/[id].tsx` | Priya, Women’s Wellness |
| [F16](drawings/F16.webp) | Planned maintenance | `/status/maintenance` | `app/status/[id].tsx` | Priya, Women’s Wellness |
| [F17](drawings/F17.webp) | App update needed | `/status/update` | `app/status/[id].tsx` | Priya, Women’s Wellness |
| [F18](drawings/F18.webp) | Signed out for safety | `/status/session` | `app/status/[id].tsx` | Priya, Women’s Wellness |
| [F19](drawings/F19.webp) | Ask could not answer | `/ask` | `app/(tabs)/ask.tsx` | Priya, Women’s Wellness |
| [F20](drawings/F20.webp) | PDF could not be made | `/summary` | `app/summary/index.tsx` | Priya, Women’s Wellness |
| [F21](drawings/F21.webp) | History, no logs yet | `/history` | `app/history.tsx` | Priya, Women’s Wellness |
| [F22](drawings/F22.webp) | Insights, not enough cycles | `/track/insights` | `app/track/insights.tsx` | Priya, Women’s Wellness |
| [F23](drawings/F23.webp) | Saved, empty | `/saved` | `app/saved.tsx` | Priya, Women’s Wellness |
| [F24](drawings/F24.webp) | Community, no posts yet | `/community` | `app/(tabs)/community.tsx` | Priya, Women’s Wellness |
| [F25](drawings/F25.webp) | Kick history, empty | `/pregnancy/kick-history` | `app/pregnancy/kick-history.tsx` | Meena, Pregnancy |
| [F26](drawings/F26.webp) | Growth, no entries | `/baby/growth` | `app/baby/growth.tsx` | Kavya, Motherhood |
| [F27](drawings/F27.webp) | Story has ended | `/community/story/gone` | `app/community/story/[id].tsx` | Priya, Women’s Wellness |
| [F28](drawings/F28.webp) | A number that looks wrong | `/pregnancy/scan` | `app/pregnancy/scan.tsx` | Meena, Pregnancy |
| [F29](drawings/F29.webp) | A weight that looks wrong | `/baby/growth-add` | `app/baby/growth-add.tsx` | Kavya, Motherhood |
| [F30](drawings/F30.webp) | Comment has a phone number | `/community/comment/breakfast` | `app/community/comment/[id].tsx` | Priya, Women’s Wellness |
| [F31](drawings/F31.webp) | Comment is too long | `/community/comment/breakfast` | `app/community/comment/[id].tsx` | Priya, Women’s Wellness |
| [F32](drawings/F32.webp) | Wrong PIN | `/unlock` | `app/unlock.tsx` | Priya, Women’s Wellness |
| [F33](drawings/F33.webp) | Notifications are off on the phone | `/profile/notifications` | `app/profile/notifications.tsx` | Priya, Women’s Wellness |

## Pages without a drawing

| Address | Page | Why |
|---|---|---|
| `/period-date` | `app/period-date.tsx` | "Another day" in C10 needs a calendar |
| `/screens` | `app/screens.tsx` | The list of drawings, development and test builds only |

Also without a drawing: Home before any period is logged, the nickname page for a teen (it uses A7), and "See a doctor first" at `/suggest/doctor`.

Codes B12, B19, B33 and B35 were removed from the board and stay unused.

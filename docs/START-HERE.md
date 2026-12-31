# Start here

The Femi9 app is a women's health app for Android and iPhone, built in **React Native (Expo)**. All 211 designed screens are built and work on the phone with data kept there. There is **no server yet**: sign-in, SMS codes, community posts and AI answers are stand-ins. Your work starts at the phone test and the backend.

## Read in this order
1. This page
2. [FLOW.md](FLOW.md): how the whole app flows, with diagrams. The most useful page here
3. [STORY.md](STORY.md): the first idea, the design choices, the method
4. [HANDOFF.md](HANDOFF.md): how the code is put together, what is real, stores and test build
5. [ROADMAP.md](ROADMAP.md): what to do next, in order
6. [OPEN-POINTS.md](OPEN-POINTS.md): safety gaps to close, and what waits for Femi9, doctors and legal

When you need them: [SCREENS.md](SCREENS.md) finds any screen, [BUILDING.md](BUILDING.md) is how to build one, [PRD-DIFFERENCES.md](PRD-DIFFERENCES.md) says which document wins.

## Using an AI assistant
`AGENTS.md` in the main folder has the rules, the map of the code and the mistakes to avoid. Most coding assistants read it by themselves, and `CLAUDE.md` points Claude Code to it. Open the project folder, not single files. A good first message:

> Read AGENTS.md and docs/START-HERE.md. I want to work on screen D34. Look it up in docs/SCREENS.md, read its part of docs/FLOW.md, look at docs/drawings/D34.webp and the page's code, then tell me what you would change before you change it.

Give it a screen code whenever you can: it finds the right drawing, page and flow at once.

## Get the code running
Needs Node 22. Android Studio for Android, a Mac with Xcode for iPhone.
```
git clone https://github.com/InAi-community/femi9-app.git
cd femi9-app
npm install
npm run typecheck && npm run lint && npm test
npm run android        # or: npm run ios
```
- All the work is on the branch `claude/project-thread-oh6b1s`, which is the default today, and in pull request 1. `main` is empty until that is merged.
- If the repo is private, the owner invites your GitHub name under Settings > Collaborators.
- To only look at it: install the [Android test app](https://github.com/InAi-community/femi9-app/releases/download/test-build/femi9-test.apk). "All screens (test)" on its first page opens every screen with sample data. Any 6 digits work as a code.
- The drawings on one board: https://claude.ai/artifact/SK5HN5XLWDzAGHkgLDWEWg

## What was checked, and what wasn't
| Checked | Not checked |
|---|---|
| Types, lint, 24 tests | On an iPhone: never built or run |
| All 211 screens next to their drawings, at one phone size in a browser | A range of Android phones, small screens |
| Both sign-up walks and the links on Home | Large text, TalkBack, VoiceOver |
| An audit of the code by someone who hadn't built it | Tamil and Hindi, which have no text yet |
| The Android test file builds and downloads | Medical and legal content: all samples |

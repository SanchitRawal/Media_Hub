## media-hub — README

This repository contains an Expo React Native app demonstrating a WebView, local notifications, and an HLS video player with custom controls.

Current docs in repo
- `README.md` (this file): concise overview and run instructions.
- `SETUP.md`: environment and platform setup notes.
- `QUICKSTART.md`: quick run commands.
- `START_HERE.md`: onboarding for contributors.
- `PROJECT_OVERVIEW.md`: detailed architecture and goals.

Archived docs
- Full copies of large docs were moved to `archived_docs/` to reduce root clutter. See `archived_docs/` for `CHECKLIST.md`, `COMPLETION_REPORT.md`, `FEATURES.md`, `INDEX.md`, and `SUMMARY.md`.

What changed in code (short)
- Centralized notification response handling in `services/notificationService.ts` and used it from `screens/WebViewScreen.tsx` to avoid listener leaks.
- Fixed timeout typing and playback-status handling in `screens/VideoPlayerScreen.tsx` to prevent runtime/TS issues.
- Small navigation casts (`any`) where RN typing was restrictive for fast local development.

Quick start
1. Install dependencies:

```bash
npm install
```

2. Start Expo / Metro:

```bash
npm start
```

3. Open on device/emulator via Expo dev tools (scan QR with Expo Go or choose emulator).

Important notes
- If `pnpm` isn't installed, use `npm install` as above.
- Metro may prompt to use an alternate port if 8081 is busy (it will select another port automatically).

What to test locally
- WebView loads `https://www.example.com` and shows a loading spinner.
- Info notification (3s) and Video notification (4s) schedule properly; tapping the video notification opens the video player.
- Video player plays HLS streams, supports play/pause, skip, mute, fullscreen, and stream switching.

Troubleshooting quick tips
- Video not playing: check network and try different stream.
- Notifications not showing: ensure permissions granted and check device settings.
- If Metro fails to start, stop any other Metro servers or accept the alternate port prompt.

Restore or changes
- To restore any removed doc, copy from `archived_docs/` back to the project root or tell me which file to restore and I will do it.

License
- MIT

If you want additional details added to this `README.md` (examples, badges, or CLI snippets), tell me what to include.

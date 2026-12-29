# Test plan

Use README commands for automated checks. Jest runs in band with the Expo preset. Inspect both development and release bundles. An export alone cannot verify startup.

## Device checks

- On a fresh install, read all three onboarding pages and use Skip. Reopen after closing to check persistence.
- Play Classic. Try tapping a locked letter, replacing a draft, entering repeated letters, deleting and submitting twice. Use a final hint on an empty score. Skip three times and verify the result and saved vocabulary after relaunch.
- Pause locally, wait 25 seconds and resume. Check the remaining time. Repeat with a ranked game and confirm the server counts the interruption.
- Enable airplane mode and complete a practice category with no timer. Test every theme, large fonts, VoiceOver and TalkBack, external keyboards, small screens, landscape, reduced motion, sound and haptics.
- Repeat release checks on a physical iPhone and Android phone. Record OS, device, build identifier and failures before release.

## Staging checks

Use a separate Supabase project with two test accounts. Verify email confirmation, duplicate username handling, logout, expired tokens and password recovery. Start the same Daily twice concurrently. Confirm one stored attempt and identical masks across players. Disconnect after sending an answer, resume, and verify the version and rewards advanced once. Check expired puzzles after a long background interval. Inspect network responses for unrevealed answers. Try accessing raw words and writing game rows with the client key and each player token. Expect denial. Compare leaderboard filters at UTC midnight and Monday boundaries. Never run destructive tests against production.

## Automated scope

Run `node scripts/backend-test.mjs` to apply all migrations and the SQL seed to a disposable PostgreSQL instance in WebAssembly. It creates test roles and an auth schema stub. This exercises the real SQL functions and constraints, while token validation, Auth email delivery, PostgREST and the hosted Edge runtime still require staging. Check the Edge entry point with `deno check supabase/functions/play/index.ts` using Deno 2.

## Local verification record

- Strict TypeScript, ESLint, Deno check and all 10 Jest tests passed.
- Structural validation found 45 offline words and 24 distinct server seed words. The database harness passed including a personal rank of 106 with the top 100 displayed.
- Expo exported iOS, Android and web bundles. Chromium at 390 × 844 completed the three-skip Classic loss, saved a word, opened Food practice and used a hint. At 360 × 740 it solved 11 consecutive puzzles through the on-screen keys, reaching Difficult.
- Native app installation, device services, hosted Supabase, third-party provider sign-in and EAS builds have not been tested.

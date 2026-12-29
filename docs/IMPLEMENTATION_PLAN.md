# Implementation plan

Checked items have an implementation in the repository. Verification scope and remaining work appear below. An unchecked item may have a partial implementation.

## Phase 1 — Foundation

- [x] Initialise Expo and TypeScript.
- [x] Install compatible dependencies.
- [x] Configure Expo Router.
- [x] Configure NativeWind.
- [x] Configure linting and formatting.
- [x] Create the design system.
- [x] Create reusable UI components.
- [x] Configure application navigation.
- [x] Create light and dark themes.

## Phase 2 — Core Game Engine

- [x] Create the local word dataset.
- [x] Implement missing-letter generation.
- [x] Implement difficulty progression.
- [x] Implement keyboard interaction.
- [x] Implement timer logic.
- [x] Implement lives.
- [x] Implement hints.
- [x] Implement scoring.
- [x] Implement answer validation.
- [x] Implement streaks.
- [x] Create game engine tests.

At the end of this phase, a complete unranked Classic game should
be playable locally.

## Phase 3 — Main Application Screens

- [x] Splash screen.
- [x] Onboarding.
- [x] Home screen.
- [x] Classic gameplay.
- [x] Practice mode.
- [x] Game results.
- [x] Word review.
- [x] Settings.
- [x] Local guest progress.
- [x] Animations and feedback.

## Phase 4 — Backend and Authentication

- [ ] Configure Supabase.
- [x] Create database schema.
- [x] Create database migrations.
- [ ] Implement authentication.
- [x] Create player profiles.
- [x] Implement Row Level Security.
- [x] Create word seeding scripts.
- [ ] Implement secure ranked gameplay.
- [ ] Implement account management.

## Phase 5 — Worldwide Competition

- [x] Implement global leaderboards.
- [x] Implement country rankings.
- [x] Implement weekly rankings.
- [x] Implement all-time rankings.
- [x] Implement personal ranking.
- [x] Implement Daily Challenge.
- [x] Implement daily leaderboards.
- [x] Implement competitive score validation.

## Phase 6 — Player Engagement

- [x] XP system.
- [x] Player titles.
- [x] Daily streaks.
- [ ] Achievements.
- [ ] Personal statistics.
- [x] Game history.
- [x] Saved vocabulary.
- [x] Shareable results.

## Phase 7 — Quality Assurance

- [x] Unit testing.
- [x] Component testing.
- [ ] Backend integration testing.
- [ ] Accessibility testing.
- [ ] Network failure testing.
- [ ] Performance optimisation.
- [ ] Responsive layout testing.
- [x] Bug fixes.

## Phase 8 — Release Preparation

- [x] Original app icon.
- [x] Splash screen.
- [ ] Production configuration.
- [x] EAS configuration.
- [x] Android build preparation.
- [x] iOS build preparation.
- [x] Environment documentation.
- [x] Deployment documentation.
- [ ] Final MVP acceptance testing.

---


## Delivery notes

1. Foundation is implemented in app/_layout.tsx, app/(tabs), src/ui.tsx and the Expo, Metro, Babel and NativeWind configuration. TypeScript and ESLint passed. Run npm start. Native device checks remain.
2. Core gameplay lives in supabase/functions/_shared/engine.ts and src/game. Jest covers score, time, streaks, duplicate actions and keyboard editing. Run npm test. Both development decks are finite. Of 1,500 target words, 69 exist. Editorial review and automatic ambiguity detection remain.
3. The guest path includes onboarding, Classic, Practice, history, settings and review. A phone-sized Chromium test exercised skipping three words, saving vocabulary and starting Practice. App screens are in app and src/intro.tsx. Feedback includes sound, haptics and a fade. Further animation, accessibility and results detail remain.
4. The SQL migrations, seed, play endpoint, auth and account screens are implemented locally. Use docs/DEPLOYMENT.md. The database harness uses stubbed identities. No hosted Auth, OAuth, Edge deployment or recovery flows have been verified. Private avatars, moderation, guest import and remote settings remain.
5. src/ranking.tsx and src/competition.tsx connect to standings and ranked modes. SQL checks cover two users, ordering, filters and one attempt per day. Test real clients next, including reconnect, midnight and concurrent writes. Historical date picker and daily status preview remain.
6. src/progress.tsx derives titles, streaks and ten badges. Device history and vocabulary do not sync. Ranking badges, unlock dates, celebrations, detailed rank changes and a lifetime profile view remain.
7. Run the checks in README.md. See docs/TESTING.md for additional manual and hosted checks. Network fault injection, device performance and assistive technology checks remain open.
8. assets/icon.png, app.json and eas.json provide build inputs. Verify identifiers, privacy disclosures, signing and store requirements. No signed build, release or store submission has been made.

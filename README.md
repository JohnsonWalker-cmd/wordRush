# WordRush

Fill the blanks. Climb the ranks.

Use Node 22.14+ and npm. Run these commands in the repository root.

```sh
npm ci
node scripts/validate.mjs
npm run check
npm run lint
npm test
npm start
```

Open with an SDK 54 compatible Expo Go client or build locally with Android Studio and Android SDK via `npx expo run:android`. On macOS with Xcode and CocoaPods use `npx expo run:ios`. Press w at the Expo prompt for web. Guest play needs no credentials. For a production web smoke check run `npx expo export -p web` then `npx serve -s dist`.

## Game rules

Fill just the blanks, then submit. One mistake, skip or expired clock costs a Classic life. Hints reveal the leftmost hidden letter, cost up to five existing points and never take a life. A hint that completes the puzzle ends the chain without awarding points. The starter deck ends after 25 Classic questions if all three lives have not already been spent. Practice ends when the selected pool is exhausted. Practice games have unlimited hints and lives.

Edit the shared engine in `supabase/functions/_shared/engine.ts`. The device controller is in `src/game/store.ts`, tiles and keys in `src/game/keyboard.tsx`, routes in `app`, and theme controls in `src/ui.tsx`. Game history is local to the device and capped at 100 results. Saved vocabulary and preferences are also shared by device users.

## Vocabulary

45 original offline English entries across three categories, 15 per tier. The target is 500 per tier. Review content, rights, definitions, offensive terms and ambiguity manually before import. Use an array matching src/game/words.json and run `node scripts/validate.mjs path/to/additions.json` to validate and append. Include spelling variants in alternatives. A variant must fit all revealed letters. Definitions distinguish competing matches. Structural validation does not replace editorial review.

See [requirements](docs/PRD.md), [plan](docs/IMPLEMENTATION_PLAN.md) and [architecture](docs/ARCHITECTURE.md).

The separate development seed in supabase/words.json adds 24 words (eight per tier), so there are 69 unique entries in the project. Ranked Classic currently caps at 18 puzzles. Use `node scripts/seed.mjs` to validate and regenerate the SQL. See [deployment](docs/DEPLOYMENT.md) before connecting a backend. Run `node scripts/backend-test.mjs` for isolated PostgreSQL tests with PGlite and stubbed Auth. Device and hosted checks are in [testing](docs/TESTING.md).

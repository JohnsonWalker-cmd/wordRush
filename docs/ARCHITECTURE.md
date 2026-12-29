# WordRush architecture

The original main branch was empty. Use Expo SDK 54 with React Native 0.81 and React 19.1 for NativeWind 4 compatibility. Expo Router owns navigation. Keep presentation in app and shared controls in src. Zustand tracks device state, with AsyncStorage for guest history, vocabulary and preferences. Query owns remote reads. A local run can never be promoted to ranked.

Model a puzzle as a locked mask plus a separate editable draft. Resolve against a deadline and an immutable puzzle identity so late events cannot consume another life. The last hint can finish a word for no reward and breaks the chain. When a finite pool runs out, finish the run without repeating. Daily schedules use UTC and fixed masks.

Use PostgreSQL transactions behind authenticated Supabase calls. Store solutions privately and issue only the active mask, deadline and clue. Lock a session before checking an answer. Derive rankings from completed sessions and make rewards unique per event. Never ship service keys. Future simultaneous matches can share a schedule with separate participant sessions.

The checklist records implementation status. This design describes the target including outstanding work.

## Implementation notes

The server stores each session's deck and answer log as JSONB in a single RLS-protected row. A version predicate on updates implements optimistic concurrency in place of a long-lived lock. If two submissions arrive, the loser reads the winner's state. PostgreSQL locks the profile when settling XP. A completion trigger records one ledger entry and rejects later writes. The Daily deck is unique per UTC date and the attempt per player and day. On reconnect the function resolves every elapsed deadline, retaining the feedback interval between puzzles.

This groups several proposed tables in the PRD. Categories and hints are fields in word and session data. The active Classic session is unique per user. Unfinished sessions settle on the next authenticated request. Public reads use a restricted leaderboard function. Device settings, vocabulary and reviews currently stay local. Ten achievement states are derived from verified results without unlock dates. If history grows substantially, replace aggregate scans with stored counters and add scheduled session expiry.

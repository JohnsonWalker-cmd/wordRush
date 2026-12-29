# PROJECT: WordRush – Competitive Word Puzzle Mobile App

## 1. Your Role

Act as a senior mobile application engineer, product designer, game developer,
database architect and quality assurance engineer.

Build a production-ready, cross-platform mobile word puzzle application
called WordRush.

You are responsible for the architecture, user interface, gameplay,
backend integration, authentication, database design, testing and documentation.

Before implementing, inspect the existing repository, understand its structure,
and produce an implementation plan.

After planning, proceed with implementation in manageable phases.

Do not stop after creating the UI. Implement the actual functionality,
game logic, database integration and persistent storage.

Avoid unnecessary complexity. Write maintainable, modular, reusable and
well-documented code.

---

# 2. Product Overview

App name: WordRush

Tagline: Fill the blanks. Climb the ranks.

WordRush is a competitive word puzzle application where players complete
words by filling in missing letters.

The game progressively increases in difficulty from Easy to Medium
to Difficult.

Players earn points, gain experience, unlock achievements, maintain
daily streaks and compete against players worldwide.

The application should be entertaining, educational, competitive
and visually engaging.

The main objectives are to:

- Improve vocabulary.
- Improve spelling.
- Encourage quick thinking.
- Encourage healthy competition.
- Make learning enjoyable.
- Allow players to compete globally.
- Encourage daily engagement through challenges and achievements.

Initially support English words, but design the architecture so that
additional languages can be introduced in the future.

---

# 3. Technology Stack

Use the following technologies.

## Frontend

- React Native
- Expo
- TypeScript with strict mode
- Expo Router
- NativeWind
- Zustand for client-side game state
- TanStack Query for server state
- React Native Reanimated
- React Native Gesture Handler
- Expo Haptics
- Expo Audio
- AsyncStorage
- React Hook Form
- Zod
- Lucide React Native icons

## Backend

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Edge Functions
- Supabase Storage for profile pictures
- Supabase Realtime where appropriate
- Row Level Security

## Testing and Development

- Jest
- React Native Testing Library
- ESLint
- Prettier
- GitHub Actions
- Expo EAS Build configuration

Use mutually compatible package versions supported by the selected Expo SDK.

Use npm as the package manager unless the existing project uses
another package manager.

The application must support Android and iOS.

Keep application logic independent of UI components wherever possible.

---

# 4. Target Audience

The application is intended for:

- Students
- Young adults
- Vocabulary learners
- Casual gamers
- Competitive puzzle players
- English language learners
- Anyone interested in improving spelling

The interface must be simple enough for a first-time player to understand
without requiring lengthy instructions.

---

# 5. UI/UX Design Requirements

Create a modern, polished, playful and premium mobile gaming experience.

The application should feel competitive, satisfying and rewarding.

Develop an original visual identity.

Avoid generic admin dashboard layouts, excessive gradients, unnecessary
cards, cluttered interfaces and inconsistent spacing.

## Colour Palette

Primary purple: #6C4DFF
Secondary purple: #967DFF
Success green: #22C55E
Warning yellow: #FBBF24
Error red: #EF4444
Accent orange: #F97316
Dark background: #101126
Dark surface: #1B1D38
Light background: #F8F9FF
White: #FFFFFF
Primary dark text: #17182F

Use accessible colour combinations and adjust colours when required
to achieve sufficient contrast.

## Typography

Use a rounded, friendly font such as Nunito or Nunito Sans.

Use bold typography for:

- Game scores
- Word letters
- Page titles
- Rankings
- Primary actions
- Achievement titles

## Visual Components

Include:

- Rounded letter tiles
- Raised interactive buttons
- Animated progress bars
- Circular countdown timers
- Trophy icons
- Achievement badges
- Country flags
- Player avatars
- Animated score counters
- Streak indicators
- Heart icons for lives
- Subtle shadows
- Consistent spacing
- Celebratory confetti
- Smooth screen transitions

Use a consistent design system with reusable components.

Support both light mode and dark mode.

Dark mode should be the default design unless the user's system
preferences indicate otherwise.

## Interaction Design

- Buttons should provide visual press feedback.
- Correct answers should feel satisfying.
- Incorrect answers should provide clear feedback.
- Important actions should provide optional haptic feedback.
- Animations should be smooth and performant.
- Respect reduced motion preferences.
- Avoid unnecessary interruptions during gameplay.
- Design for different mobile screen sizes.
- Respect safe areas.
- Ensure long words fit without horizontal scrolling.

---

# 6. Core Gameplay

Players are presented with incomplete words.

They must identify and enter the missing letters before the timer expires.

Example:

A _ P L E

Correct missing letter:

P

Completed word:

APPLE

Another example:

C _ M P _ T E R

Correct missing letters:

O, U

Completed word:

COMPUTER

The game should support multiple missing letters.

Players should only enter the missing letters.

Already revealed letters should remain visible and locked.

## Letter Input System

Create a custom interactive on-screen QWERTY keyboard.

Requirements:

- Display all 26 English letters.
- Provide a backspace button.
- Provide a submit button.
- Automatically focus the first empty tile.
- Automatically move to the next empty tile after entering a letter.
- Allow players to tap an editable tile to change its letter.
- Skip locked letters.
- Allow repeated letters.
- Support physical keyboards where available.
- Prevent submission until all required blanks are filled.
- Display the active tile with a distinct border.
- Preserve accessibility labels for tiles and keyboard controls.

When a player submits an answer:

1. Validate the answer.
2. Display correct or incorrect feedback.
3. Update the score.
4. Update remaining lives.
5. Update the current streak.
6. Reveal the correct word.
7. Move to the next word after a short delay.

Ensure that double taps cannot submit an answer twice.

---

# 7. Difficulty System

The game must gradually increase in difficulty.

Difficulty should depend on:

- Word length
- Number of missing letters
- Word familiarity
- Spelling complexity
- Available time

## Easy

- Word length: 3–6 letters
- Missing letters: 1–2
- Time: 20 seconds
- Base points: 10
- Familiar everyday words

Examples:

A _ P L E = APPLE
W A _ E R = WATER
B _ O K = BOOK
H O _ S E = HOUSE
S _ N = SUN
B A _ A _ A = BANANA

## Medium

- Word length: 6–10 letters
- Missing letters: 2–4
- Time: 15 seconds
- Base points: 25
- Moderately challenging words

Examples:

C _ M P _ T E R = COMPUTER
E _ U C _ T _ O N = EDUCATION
E L _ P H _ N T = ELEPHANT
B _ S I _ E S S = BUSINESS
M _ U N T _ I N = MOUNTAIN
L _ B R _ R Y = LIBRARY

## Difficult

- Word length: 9–18 letters
- Missing letters: 4–7
- Time: 12 seconds
- Base points: 50
- Advanced vocabulary and challenging spelling

Examples:

E _ T _ A _ R D _ N _ R Y = EXTRAORDINARY
P _ Y _ H _ L _ G Y = PSYCHOLOGY
A _ C _ M M _ D _ T I O N = ACCOMMODATION
R _ S P _ N S _ B _ L _ T Y = RESPONSIBILITY
E _ T R _ P R _ N _ U R = ENTREPRENEUR

The word's assigned difficulty should take priority over word length
when the ranges overlap.

## Progressive Difficulty Rules

Classic mode should follow this progression:

- Words 1–5: Easy
- Words 6–10: Medium
- Words 11 onwards: Difficult

After reaching Difficult, gradually introduce more challenging words
and missing-letter combinations.

Avoid making the game impossible.

Display a short level transition when players progress between difficulties.

Examples:

"Medium unlocked!"
"You're getting good!"
"Difficult unlocked!"
"Let's test your vocabulary!"

## Word Generation Rules

- Select words randomly from the appropriate difficulty pool.
- Avoid repeating a word within the same game session.
- Avoid unnecessary repetition across recent sessions.
- Randomly select valid missing-letter positions.
- Never hide every letter.
- Keep enough letters visible to make the puzzle reasonably solvable.
- Ensure generated puzzles are valid.
- Detect ambiguous puzzles where multiple words could be correct.
- Use a short definition or category clue to reduce ambiguity.
- Accept legitimate alternative answers when the clue and pattern match.
- Maintain a manually reviewable list of acceptable answers where needed.
- Do not expose complete ranked answers to the client before submission.

---

# 8. Lives System

Every Classic game begins with three lives.

Represent lives using heart icons.

A player loses one life when:

- They submit an incorrect answer.
- The countdown timer reaches zero.
- They skip a word.

A player does not lose a life when:

- They answer correctly.
- They use an available hint.
- They edit an answer before submission.

When all lives are lost:

- End the game.
- Calculate the final score.
- Save the game session.
- Update player statistics.
- Update eligible leaderboards.
- Display the results screen.

Ensure a timeout and simultaneous submission cannot deduct two lives.

---

# 9. Scoring System

Implement the following scoring rules.

Correct Easy answer: 10 points
Correct Medium answer: 25 points
Correct Difficult answer: 50 points

Time bonus:

Award one point for every whole second remaining when a correct
answer is submitted.

Consecutive correct answers:

- 5 consecutive correct answers: +30 points
- 10 consecutive correct answers: +75 points
- 15 consecutive correct answers: +125 points
- 20 consecutive correct answers: +200 points

Award each milestone once per continuous streak.

An incorrect answer, skip or timeout resets the consecutive answer streak.

Hint penalty:

- Deduct 5 points for every hint used.
- Scores cannot go below zero.

Example:

A player answers a Medium word correctly with 8 seconds remaining.

Base points: 25
Time bonus: 8
Total earned: 33 points

Show an animated point indicator after correct answers.

Keep these concepts separate:

- Current game score
- Personal best score
- Lifetime XP
- Consecutive correct answer streak
- Daily playing streak
- Global ranking

All scoring rules should be configurable from a central configuration file.

Ranked scores must be calculated and validated by the backend.

---

# 10. Hint System

Each Classic game provides three hints.

A hint should:

- Reveal one correct missing letter.
- Lock the revealed letter.
- Deduct five points.
- Reduce the remaining hint count.
- Update the UI immediately.

If a hint fills the final blank, complete the word using a defined
assisted-answer rule.

Do not award streak bonuses for a word completed entirely by hints.

Show the remaining hints clearly.

Disable hints when none remain.

Do not introduce paid hints into ranked games.

---

# 11. Game Modes

## 11.1 Classic Mode

This is the primary game mode.

- Start with three lives.
- Start on Easy difficulty.
- Progress to Medium and Difficult.
- Continue until all lives are lost.
- Record the player's highest verified score.
- Participate in worldwide rankings.

## 11.2 Daily Challenge

Every registered player worldwide receives the same set of daily words.

Requirements:

- 15 words per day.
- 5 Easy words.
- 5 Medium words.
- 5 Difficult words.
- Identical words and hidden-letter positions for every player.
- One ranked attempt per player per UTC day.
- No hints.
- Allow players to attempt all 15 words.
- Incorrect answers earn zero points.
- Maintain a separate daily leaderboard.
- Reset the challenge at midnight UTC.
- Display a countdown until the next challenge.
- Allow unlimited unranked replay after completion.
- Allow interrupted attempts to resume without resetting timers.

## 11.3 Practice Mode

Allow users to practise without affecting competitive rankings.

Features:

- Select Easy, Medium or Difficult.
- Select a word category.
- Enable or disable the timer.
- Unlimited lives.
- Unlimited hints.
- Display word definitions after answering.
- Track practice accuracy.
- Support offline gameplay.

## 11.4 Time Attack

Implement after the MVP is complete.

- 60-second game.
- Unlimited words during the available time.
- No lives.
- No hints.
- Earn points for correct answers.
- Separate worldwide leaderboard.

## 11.5 Multiplayer Mode

Design the architecture to support future real-time multiplayer.

Future functionality:

- Challenge friends.
- Match against random opponents.
- Both players receive identical puzzles.
- Display live opponent progress.
- Determine the winner using verified scores.
- Support rematches.
- Maintain separate multiplayer rankings.

Do not prioritise multiplayer over a fully functioning MVP.

---

# 12. Word Database

Create an extensible word database.

The initial target is at least 1,500 unique, reviewed English words.

- 500 Easy words
- 500 Medium words
- 500 Difficult words

Include categories such as:

- Animals
- Food
- Technology
- Nature
- Countries
- Sports
- Education
- Science
- Transport
- Household items
- Professions
- Health
- Entertainment
- Everyday vocabulary
- Advanced vocabulary

Each word should contain:

- Unique ID
- Word
- Difficulty
- Category
- Definition
- Example sentence
- Word length
- Language
- Minimum missing letters
- Maximum missing letters
- Active status
- Source and licence information where applicable
- Created date
- Updated date

Example data structure:

{
  "word": "COMPUTER",
  "difficulty": "medium",
  "category": "technology",
  "definition": "An electronic device that processes data.",
  "exampleSentence": "She used her computer to complete her assignment.",
  "language": "en",
  "minMissingLetters": 2,
  "maxMissingLetters": 4,
  "isActive": true
}

Requirements:

- Normalise words to uppercase.
- Prevent duplicate entries.
- Exclude offensive and inappropriate words.
- Exclude unsupported punctuation and characters.
- Validate word length.
- Ensure missing-letter limits are valid.
- Use original definitions or appropriately licensed vocabulary sources.
- Create a repeatable database seeding script.
- Create a validation script for the word collection.
- Support importing additional words from JSON or CSV.
- Report the actual number of validated words available.

If the full dataset cannot be completed immediately, create a smaller,
fully functional starter dataset and clearly document the remaining work.

Do not claim that the full dataset exists unless it has been verified.

---

# 13. Authentication and Onboarding

Support:

- Email and password registration
- Email and password login
- Google authentication
- Apple authentication for iOS
- Forgot password
- Password reset
- Guest mode
- Logout
- Account deletion

## Registration Fields

- Username
- Email address
- Password
- Confirm password
- Country
- Optional profile avatar

Usernames must:

- Be unique regardless of letter case.
- Be between 3 and 20 characters.
- Support letters, numbers and underscores.
- Exclude inappropriate content.
- Display clear validation messages.

## Guest Mode

Guest users should be able to:

- Play practice games.
- Play unranked Classic games.
- Save local statistics.
- Explore public leaderboards.
- Create an account later.

Guest users cannot submit competitive scores.

Allow guest practice history to be transferred to a newly created account
without converting unverified scores into ranked scores.

## Onboarding Screens

Create a short, skippable onboarding experience.

Screen 1:
"Complete the word"
Explain how missing letters work.

Screen 2:
"Beat the clock"
Explain timers, lives and hints.

Screen 3:
"Compete worldwide"
Explain rankings and daily challenges.

Provide a Get Started button and a Skip option.

---

# 14. Home Screen

Design a visually engaging home screen that makes it easy to start playing.

Include:

## Header

- Player avatar
- Username
- Country flag
- Current rank
- Settings icon

## Player Summary

- Current level
- XP progress bar
- Personal best
- Daily streak
- Worldwide ranking

## Primary Action

A prominent Play button that launches Classic Mode.

## Daily Challenge

Display:

- Daily challenge title
- Completion status
- Time remaining
- Play button
- Today's result when completed

## Additional Game Modes

- Practice
- Time Attack when implemented
- Multiplayer when implemented

## Leaderboard Preview

Display the top three players and the current player's position.

Use real database records.

Display a meaningful empty state when no players have submitted scores.

## Bottom Navigation

Create four primary tabs:

1. Home
2. Leaderboard
3. Achievements
4. Profile

Keep the gameplay screen free from bottom navigation distractions.

---

# 15. Gameplay Screen

The gameplay screen is the most important screen in the application.

Prioritise readability, focus and responsive interactions.

## Top Section

- Exit or pause button
- Remaining lives
- Current score
- Current difficulty
- Current word number

## Timer Section

- Animated countdown
- Remaining seconds
- Progress indicator

Change the timer's appearance as time runs out.

- Normal state
- Warning state
- Critical state

Do not rely on colour alone.

## Main Puzzle Section

- Category label
- Short word clue
- Large individual letter tiles
- Clearly visible missing-letter tiles
- Highlighted active input tile
- Current consecutive answer streak

## Assistance Section

- Hint button
- Remaining hints
- Skip button

## Bottom Section

- Custom QWERTY keyboard
- Backspace button
- Submit button

## Correct Answer Feedback

- Animate completed tiles in green.
- Display earned points.
- Trigger optional success sound.
- Trigger optional haptic feedback.
- Update the consecutive answer streak.

## Incorrect Answer Feedback

- Briefly shake the word tiles.
- Show the correct answer.
- Remove one life.
- Reset the consecutive answer streak.
- Trigger optional error sound and haptic feedback.

## Pause Behaviour

Practice and unranked games may pause completely.

Ranked game timers must continue on the server when the app is paused,
minimised or backgrounded.

Clearly explain this behaviour before ranked games start.

---

# 16. Game Results Screen

After a game ends, display:

- Final score
- Personal best
- New personal best celebration when applicable
- Total words attempted
- Correct answers
- Incorrect answers
- Accuracy percentage
- Highest consecutive answer streak
- Highest difficulty reached
- XP earned
- Previous global rank
- Current global rank
- Achievements unlocked

Include the following actions:

- Play Again
- Review Words
- Share Results
- View Leaderboard
- Return Home

Create a shareable result using the native device share functionality.

Example:

I scored 1,250 points on WordRush!

Correct words: 34
Best streak: 12
Accuracy: 89%
Global rank: #245

Can you beat my score?

Only display verified rankings when available.

---

# 17. Word Review Screen

Allow players to review words from completed games.

Display:

- The original incomplete word.
- The completed word.
- The player's submitted answer.
- Correct or incorrect status.
- Word definition.
- Example sentence.
- Difficulty.
- Time taken.

Include a feature to save challenging words for future practice.

Create a personal vocabulary collection named My Words.

---

# 18. Worldwide Leaderboard

Implement a real, database-backed competitive ranking system.

Leaderboard categories:

- Global
- Country
- Daily Challenge
- Weekly
- All Time

Allow users to filter by supported game mode and ranking period.

## Leaderboard UI

Display:

- Top three players using a podium layout.
- Gold, silver and bronze badges.
- Rank number.
- Player avatar.
- Username.
- Country flag.
- Verified score.
- Current player's highlighted position.
- Pagination or infinite scrolling.
- Pull-to-refresh.
- Search by username.

Show the current player's ranking even when they are outside
the top 100.

## Ranking Rules

Classic All-Time:

Use each player's highest verified Classic game score.

Weekly:

Use each player's highest verified Classic score during the current
UTC week, beginning Monday.

Daily Challenge:

Use the player's verified daily challenge score for the selected date.

Country:

Apply the selected country filter before calculating positions.

Tie-breaking rules:

1. Higher score.
2. More correct answers.
3. Lower total verified answering time.
4. Earlier completion timestamp.
5. Stable unique session ID for deterministic ordering.

Ensure that one player cannot occupy multiple positions within
the same leaderboard.

Use efficient PostgreSQL queries, indexes and ranking functions.

Do not use hardcoded players or fake rankings in production.

---

# 19. Experience Points and Player Ranks

Create a progression system separate from competitive game scores.

Award XP as follows:

- Correct Easy answer: 5 XP
- Correct Medium answer: 10 XP
- Correct Difficult answer: 20 XP
- Complete a Daily Challenge: 50 XP
- Reach a new personal best: 25 XP

Award XP from verified, eligible activities.

Prevent duplicate XP awards when requests are retried.

## Player Titles

0 XP: Beginner
500 XP: Apprentice
1,500 XP: Word Explorer
3,000 XP: Word Specialist
6,000 XP: Word Master
10,000 XP: Grandmaster
20,000 XP: Legend

Display:

- Current title.
- Current XP.
- XP required for the next title.
- Animated progress bar.
- Rank-up celebration.

---

# 20. Daily Streak System

Track consecutive UTC days on which a registered player completes
an eligible game.

Requirements:

- Completing a verified game increases the streak once per day.
- Multiple games on the same day must not increase the streak again.
- Missing a complete day resets the streak.
- Store the longest streak achieved.
- Display the current streak using a flame icon.
- Celebrate streak milestones.
- Use server timestamps for competitive progression.

Streak milestones:

- 3 days
- 7 days
- 14 days
- 30 days
- 60 days
- 100 days

---

# 21. Achievements

Implement an achievement system with locked and unlocked states.

Initial achievements:

First Steps:
Complete your first game.

Perfect Five:
Answer five consecutive words correctly.

Unstoppable:
Answer twenty consecutive words correctly.

Vocabulary Beginner:
Complete 100 words correctly.

Word Collector:
Complete 500 words correctly.

Vocabulary Master:
Complete 1,000 words correctly.

Speedster:
Complete a word correctly in under two seconds.

Perfect Game:
Complete a Daily Challenge without making a mistake.

Dedicated:
Maintain a seven-day streak.

Committed:
Maintain a thirty-day streak.

Top Competitor:
Reach the global top 100.

Elite Player:
Reach the global top 10.

World Champion:
Reach first place on the global leaderboard.

For ranking achievements, require a meaningful minimum number of
eligible competitors before awarding them.

Display:

- Achievement icon
- Achievement name
- Description
- Progress
- Unlock date
- Locked or unlocked status

Show a celebration when a new achievement is unlocked.

---

# 22. Profile Screen

Display:

- Profile picture
- Username
- Country flag
- Player title
- XP
- Account creation date
- Worldwide ranking
- Country ranking
- Personal best
- Games played
- Total correct words
- Accuracy percentage
- Longest answer streak
- Current daily streak
- Longest daily streak
- Achievements
- Recent game history

Allow users to:

- Edit username.
- Change profile picture.
- Update country with reasonable anti-abuse restrictions.
- Review game history.
- Access saved vocabulary.
- Share their profile.
- Manage privacy settings.

Do not expose email addresses or private authentication data
in public profiles.

---

# 23. Settings Screen

Include:

- Edit profile
- Sound effects toggle
- Haptic feedback toggle
- Light mode
- Dark mode
- System theme
- Reduced motion
- Notification preferences
- How to play
- Scoring rules
- Privacy policy
- Terms and conditions
- Help and feedback
- Logout
- Delete account

Persist user preferences.

Do not display non-functional settings or buttons.

---

# 24. Database Architecture

Design a normalised PostgreSQL database using Supabase.

Create migrations for the following tables.

## profiles

- id
- username
- avatar_url
- country_code
- total_xp
- current_daily_streak
- longest_daily_streak
- last_played_date
- created_at
- updated_at

Reference the authenticated user's UUID.

## categories

- id
- name
- slug
- icon
- is_active
- created_at

## words

- id
- word
- difficulty
- category_id
- definition
- example_sentence
- language
- word_length
- min_missing_letters
- max_missing_letters
- source
- licence
- is_active
- created_at
- updated_at

## game_sessions

- id
- user_id
- game_mode
- status
- score
- correct_answers
- incorrect_answers
- highest_streak
- lives_remaining
- hints_used
- highest_difficulty
- total_answer_time_ms
- xp_earned
- is_ranked
- is_verified
- started_at
- completed_at

## session_puzzles

- id
- session_id
- word_id
- sequence_number
- hidden_positions
- revealed_positions
- issued_at
- deadline_at
- resolved_at

## game_answers

- id
- session_id
- puzzle_id
- submitted_answer
- is_correct
- answer_type
- time_taken_ms
- hints_used
- points_earned
- created_at

## daily_challenges

- id
- challenge_date
- created_at

## daily_challenge_words

- id
- challenge_id
- word_id
- sequence_number
- hidden_positions

## daily_challenge_attempts

- id
- challenge_id
- user_id
- session_id
- status
- score
- started_at
- completed_at

Enforce one ranked attempt per user per challenge.

## achievements

- id
- name
- description
- icon
- requirement_type
- requirement_value
- created_at

## user_achievements

- id
- user_id
- achievement_id
- unlocked_at

## saved_words

- id
- user_id
- word_id
- created_at

## xp_transactions

- id
- user_id
- session_id
- event_type
- amount
- idempotency_key
- created_at

## user_settings

- user_id
- sound_enabled
- haptics_enabled
- theme
- reduced_motion
- notifications_enabled
- updated_at

Add other tables where necessary.

Implement:

- Primary keys
- Foreign keys
- Unique constraints
- Check constraints
- Appropriate indexes
- Row Level Security policies
- Database functions
- Safe transactions
- Seed scripts
- Created and updated timestamps

Do not store unnecessary duplicate data.

---

# 25. Backend and Competitive Integrity

Implement server-authoritative ranked gameplay.

The mobile application should never be trusted to decide its own
competitive score, XP or ranking.

Create secure backend functions or endpoints for:

- Starting a ranked game.
- Retrieving the current puzzle.
- Submitting an answer.
- Using a hint.
- Skipping a word.
- Processing a timeout.
- Recovering a game session.
- Completing a game.
- Retrieving leaderboard entries.
- Retrieving a player's ranking.
- Starting a daily challenge.
- Retrieving player statistics.
- Awarding achievements.
- Awarding XP.
- Updating daily streaks.

## Ranked Gameplay Flow

1. The authenticated player requests a new game.
2. The server creates a game session.
3. The server selects the next word.
4. The server determines the missing letters.
5. The server sends only the puzzle information required for display.
6. The server records the question deadline.
7. The player submits the missing letters.
8. The server validates the answer and timing.
9. The server calculates points and updates lives.
10. The server returns feedback and the next game state.
11. The server finalises the game and updates rankings.

## Security Requirements

- Validate authentication for protected operations.
- Validate all incoming request data.
- Prevent direct client modifications to scores.
- Prevent direct client modifications to XP.
- Prevent direct access to unrevealed ranked answers.
- Keep privileged credentials on the backend.
- Do not include Supabase service-role credentials in the mobile app.
- Prevent duplicate submissions.
- Prevent replaying completed ranked sessions.
- Rate-limit sensitive operations.
- Use server-controlled timestamps.
- Enforce puzzle deadlines.
- Implement idempotent operations.
- Prevent users from modifying another player's records.
- Avoid exposing private information through leaderboard queries.
- Handle concurrent requests safely.
- Use transactions for score and progression updates.
- Log application errors without exposing sensitive data.

Account for normal network delays when designing timed ranked gameplay.

Keep offline practice word data separate from protected ranked data.

---

# 26. Offline Behaviour and Network Errors

The application should handle unstable internet connections gracefully.

## Offline Support

Allow:

- Practice mode.
- Local preferences.
- Local guest statistics.
- Previously saved vocabulary where available.

Require an internet connection for:

- Ranked Classic games.
- Daily Challenge ranked attempts.
- Worldwide leaderboard updates.
- Competitive score submission.
- Account synchronisation.

If a connection is lost during a ranked game:

- Show a clear connection status.
- Attempt to reconnect automatically.
- Retrieve the server's current game state.
- Do not reset server deadlines.
- Do not award unverified points.
- Avoid duplicate submissions.
- Clearly communicate whether the game can continue.

Implement loading, skeleton, empty, error, retry and offline states.

Never display a successful score submission when it has failed.

---

# 27. Accessibility

Follow accessibility best practices.

Requirements:

- Screen reader support.
- Meaningful accessibility labels.
- Logical focus order.
- Sufficient colour contrast.
- Touch targets of approximately 44–48 logical pixels or larger.
- Support for larger text.
- Reduced motion support.
- Do not communicate correctness using colour alone.
- Accessible countdown warnings.
- Clearly distinguish editable and locked letters.
- Announce correct and incorrect answers appropriately.
- Provide an untimed practice option.

Ensure keyboard buttons and puzzle tiles are usable with assistive
technologies.

---

# 28. Project Structure

Use a feature-based architecture.

Suggested structure:

app/
  _layout.tsx
  index.tsx

  (auth)/
    login.tsx
    register.tsx
    forgot-password.tsx
    reset-password.tsx

  (tabs)/
    _layout.tsx
    home.tsx
    leaderboard.tsx
    achievements.tsx
    profile.tsx

  game/
    classic.tsx
    daily.tsx
    practice.tsx
    results.tsx
    review.tsx

  onboarding/
  settings/
  my-words/

src/
  components/
    ui/
    game/
    leaderboard/
    profile/

  features/
    auth/
    game/
    leaderboard/
    achievements/
    profile/
    daily-challenge/
    vocabulary/

  hooks/
  services/
  stores/
  types/
  constants/
  utils/
  validation/
  theme/
  data/
  lib/

assets/
  fonts/
  images/
  icons/
  sounds/
  animations/

supabase/
  migrations/
  functions/
  seed.sql

scripts/
  seed-words.ts
  validate-words.ts

tests/
  unit/
  integration/
  components/

docs/

Adjust the structure where necessary to follow current Expo Router
conventions.

Do not place all application logic inside a single component.

---

# 29. Reusable Components

Create reusable components for:

- AppButton
- AppText
- AppInput
- AppHeader
- ScreenContainer
- Avatar
- CountryFlag
- LetterTile
- WordBoard
- GameKeyboard
- KeyboardKey
- CountdownTimer
- LivesIndicator
- ScoreCounter
- DifficultyBadge
- HintButton
- StreakIndicator
- ProgressBar
- LeaderboardRow
- LeaderboardPodium
- AchievementBadge
- StatisticsCard
- GameModeCard
- DailyChallengeCard
- ConfirmationModal
- LoadingState
- EmptyState
- ErrorState
- OfflineBanner
- ToastNotification
- CelebrationAnimation

Use shared design tokens for typography, spacing, colours,
border radii and animation durations.

---

# 30. Testing Requirements

Write automated tests for the core application logic.

## Game Engine Tests

- Missing letters are generated correctly.
- Revealed letters remain locked.
- Word difficulty changes at the correct stage.
- Duplicate words are prevented within a session.
- Repeated letters work correctly.
- Correct answers award the correct score.
- Incorrect answers deduct one life.
- Timeouts deduct one life.
- Hints reveal valid letters.
- Hint penalties are calculated correctly.
- Scores cannot become negative.
- Streak bonuses are awarded correctly.
- Games end when lives reach zero.
- Duplicate submissions are ignored.
- Simultaneous timeout and answer events resolve once.

## Authentication Tests

- Username validation.
- Email validation.
- Password validation.
- Login and logout.
- Registration errors.
- Guest mode.

## Leaderboard Tests

- Correct ranking order.
- Correct tie-breaking.
- One entry per player.
- Country filtering.
- Weekly rankings.
- Daily rankings.
- Personal ranking outside the top 100.
- Rejection of unverified scores.

## Backend Tests

- A user cannot update their own competitive score directly.
- A user cannot modify another player's data.
- A daily challenge cannot be attempted twice in ranked mode.
- XP cannot be awarded twice for the same event.
- A completed game cannot be replayed for additional points.
- Ranked answers are protected before submission.

## UI Tests

- Keyboard input.
- Tile editing.
- Submit button.
- Hint button.
- Timer behaviour.
- Screen navigation.
- Loading states.
- Offline states.
- Error handling.
- Accessibility labels.

Use the Arrange, Act, Assert testing pattern.

Run tests, TypeScript checks and linting regularly.

Fix failures before considering a feature complete.

---

# 31. Git and Code Quality

Use:

- Strict TypeScript.
- Meaningful variable names.
- Small, focused functions.
- Reusable components.
- Explicit data types.
- Centralised configuration.
- Separation of concerns.
- Consistent error handling.
- Environment variables.
- Conventional commit messages.

Avoid:

- Unnecessary use of any.
- Hardcoded credentials.
- Duplicated game logic.
- Large monolithic components.
- Unnecessary dependencies.
- Unverified score updates.
- Hardcoded leaderboard records.
- Placeholder functionality presented as complete.

Create:

- README.md
- .env.example
- .gitignore
- CONTRIBUTING.md
- Database migrations
- Database seed scripts
- Testing documentation
- Architecture documentation
- GitHub Actions CI workflow

Ensure secrets and local environment files are excluded from Git.

Do not push to remote repositories or publish to app stores without
explicit permission.

---

# 32. Development Roadmap

Implement the application in the following phases.

## Phase 1 — Foundation

- Initialise Expo and TypeScript.
- Install compatible dependencies.
- Configure Expo Router.
- Configure NativeWind.
- Configure linting and formatting.
- Create the design system.
- Create reusable UI components.
- Configure application navigation.
- Create light and dark themes.

## Phase 2 — Core Game Engine

- Create the local word dataset.
- Implement missing-letter generation.
- Implement difficulty progression.
- Implement keyboard interaction.
- Implement timer logic.
- Implement lives.
- Implement hints.
- Implement scoring.
- Implement answer validation.
- Implement streaks.
- Create game engine tests.

At the end of this phase, a complete unranked Classic game should
be playable locally.

## Phase 3 — Main Application Screens

- Splash screen.
- Onboarding.
- Home screen.
- Classic gameplay.
- Practice mode.
- Game results.
- Word review.
- Settings.
- Local guest progress.
- Animations and feedback.

## Phase 4 — Backend and Authentication

- Configure Supabase.
- Create database schema.
- Create database migrations.
- Implement authentication.
- Create player profiles.
- Implement Row Level Security.
- Create word seeding scripts.
- Implement secure ranked gameplay.
- Implement account management.

## Phase 5 — Worldwide Competition

- Implement global leaderboards.
- Implement country rankings.
- Implement weekly rankings.
- Implement all-time rankings.
- Implement personal ranking.
- Implement Daily Challenge.
- Implement daily leaderboards.
- Implement competitive score validation.

## Phase 6 — Player Engagement

- XP system.
- Player titles.
- Daily streaks.
- Achievements.
- Personal statistics.
- Game history.
- Saved vocabulary.
- Shareable results.

## Phase 7 — Quality Assurance

- Unit testing.
- Component testing.
- Backend integration testing.
- Accessibility testing.
- Network failure testing.
- Performance optimisation.
- Responsive layout testing.
- Bug fixes.

## Phase 8 — Release Preparation

- Original app icon.
- Splash screen.
- Production configuration.
- EAS configuration.
- Android build preparation.
- iOS build preparation.
- Environment documentation.
- Deployment documentation.
- Final MVP acceptance testing.

---

# 33. Future Features

Document these features for future releases.

Do not allow them to delay the MVP.

- Real-time multiplayer
- Friends and friend requests
- Private competitions
- Country Battles
- Weekly tournaments
- Seasonal rankings
- Time Attack mode
- Additional languages
- Custom vocabulary collections
- Educational classroom competitions
- Avatar customisation
- Cosmetic rewards
- Daily missions
- Push notification reminders
- Additional word categories
- Premium themes
- Advanced vocabulary analytics

## Country Battles

Create a future competitive feature where players represent their
countries in weekly vocabulary competitions.

Calculate country rankings using verified scores from the top 50
eligible players per country.

Require a minimum number of eligible participants before a country
can enter the competitive rankings.

Display country flags, positions, scores and weekly movement.

---

# 34. MVP Acceptance Criteria

The MVP is complete when:

1. A new player can register and log in.
2. A guest can play without registering.
3. A player can start and complete a Classic game.
4. A player can enter missing letters correctly.
5. The game progresses from Easy to Medium to Difficult.
6. The timer works accurately.
7. Lives are deducted correctly.
8. Hints work correctly.
9. Scores are calculated correctly.
10. Players can review completed words.
11. Registered users can submit verified ranked scores.
12. Two different users can compete on the same leaderboard.
13. Global rankings are calculated correctly.
14. Country rankings work.
15. Daily challenges work.
16. Daily ranked attempts are limited correctly.
17. Player statistics persist across sessions.
18. XP and achievements are awarded correctly.
19. Practice mode works offline.
20. Guest scores cannot enter competitive leaderboards.
21. Competitive scores cannot be directly manipulated by clients.
22. The app handles network failures gracefully.
23. Light and dark themes work.
24. Core gameplay is accessible.
25. Automated tests pass.
26. TypeScript checks pass.
27. Linting passes.
28. Setup and deployment instructions are documented.
29. The application runs successfully on its supported platforms,
    with any untested platforms clearly identified.
30. There are no non-functional buttons or misleading placeholder features.

---


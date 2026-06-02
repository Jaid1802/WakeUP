# Hunter System - Solo Leveling Inspired Workout App

A gamified workout application inspired by Solo Leveling, built with React, Supabase, and Tailwind CSS.

## Architecture

### Tech Stack
- **Frontend**: React 18 with TypeScript
- **Backend**: Supabase Edge Functions (Hono web server)
- **Database**: Supabase key-value store
- **Auth**: Supabase Authentication
- **Styling**: Tailwind CSS v4 with custom Solo Leveling theme
- **UI Components**: shadcn/ui (Radix UI primitives)

### Three-Tier Architecture
```
Frontend (React) → Server (Hono Edge Function) → Database (Supabase KV Store)
```

## Features Implemented

### ✅ MVP Core Features

1. **User Authentication**
   - Email/password signup and signin
   - Automatic email confirmation (demo mode)
   - Session management with Supabase Auth
   - Protected routes

2. **User Profile System**
   - Rank progression (F → E → D → C → B → A → S → SS)
   - Level system with XP tracking
   - Mana system (drains during workouts, regenerates via rest)
   - Strength stat
   - Stat point allocation on level-up
   - Real-time stat displays with progress bars

3. **Daily Quest System**
   - Three daily quests per user
   - Quest types: pushups, squats, running
   - Progress tracking tied to workouts
   - Claimable rewards (XP)
   - Quest completion with confetti effects
   - Auto-reset daily

4. **Workout Logger**
   - 80+ curated exercises inspired by workout.cool (covering chest, back, shoulders, arms, legs, core, etc.)
   - Search and filtering system (by equipment, muscle group, difficulty)
   - Inputs: reps, sets, duration, intensity multiplier
   - Real-time XP and mana cost calculation
   - Quest progress integration mapping specific exercises (e.g. diamond pushups) to broader quest categories (e.g. pushups)
   - Level-up detection and celebration

5. **XP & Leveling Mechanics**
   - Dynamic XP formula: `baseXP × reps × sets × (duration/60) × intensity`
   - Progressive level thresholds (100 XP for L1, scaling to 2100+ for higher levels)
   - Rank thresholds tied to level milestones
   - +3 stat points per level
   - Stat allocation: +10 max mana or +1 strength per point

6. **Leaderboard**
   - Global rankings by level and XP
   - Top 100 hunters displayed
   - Rank badges and avatars
   - Special styling for top 3 positions

7. **Solo Leveling Aesthetic**
   - Dark theme (#0a0a0f background)
   - Neon accents (cyan, purple, gold)
   - Glass-morphism effects
   - Custom rank colors
   - Gradient text effects
   - Custom scrollbar

### Game Mechanics

#### XP Calculation
```javascript
XP = baseXP × reps × sets × (duration / 60) × intensity
```

**Base XP values:**
- Core/Cardio/Light (Plank, Running, Calves): 1 - 2 XP
- Bodyweight/Machines (Pushups, Squats, Band Work): 2 - 2.5 XP
- Free Weights/Dumbbells (Lunges, Flyes, Rows): 3 - 3.5 XP
- Heavy Compounds (Bench, Pullups, Cleans): 4 - 4.5 XP
- Major Lifts (Barbell Squats, Deadlifts): 5 XP

#### Mana System
- Mana Cost = XP Gained × 0.5
- Regeneration: +20 mana per rest (button click)
- Max mana increases with stat allocation

#### Level Progression
- Levels 1-9: Fixed thresholds (100, 150, 200, 300, 450, 650, 900, 1200, 1600, 2100 XP)
- Level 10+: 2100 + (level - 9) × 500 XP

#### Rank Thresholds
- F-Rank: Level 0-9
- E-Rank: Level 10-19
- D-Rank: Level 20-34
- C-Rank: Level 35-49
- B-Rank: Level 50-69
- A-Rank: Level 70-89
- S-Rank: Level 90-119
- SS-Rank: Level 120+

## API Endpoints

All routes prefixed with `/make-server-fa0e873c/`

### Public Routes
- `GET /health` - Health check
- `POST /signup` - Create new user account
- `GET /leaderboard` - Get top 100 hunters

### Protected Routes (require Authorization header)
- `GET /profile` - Get user profile
- `POST /profile/stats` - Allocate stat points
- `GET /quests` - Get daily quests
- `POST /quests/:questId/claim` - Claim quest reward
- `POST /workouts` - Log workout session
- `POST /mana/regen` - Regenerate mana
- `GET /workouts/history` - Get workout history

## Data Models

### User Profile
```typescript
{
  id: string;
  username: string;
  email: string;
  level: number;
  xp: number;
  rank: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';
  mana: number;
  maxMana: number;
  strength: number;
  statPoints: number;
  createdAt: string;
}
```

### Quest
```typescript
{
  id: number;
  name: string;
  description: string;
  target: number;
  progress: number;
  type: string;
  reward: number;
  completed: boolean;
}
```

### Workout Log
```typescript
{
  userId: string;
  exercise: string;
  reps: number;
  sets: number;
  duration: number;
  intensity: number;
  xpGained: number;
  manaCost: number;
  timestamp: string;
}
```

## Key-Value Store Schema

The app uses Supabase's key-value store with the following key patterns:

- `user:{userId}` - User profile data
- `quests:{userId}:{date}` - Daily quests for a specific user and date
- `workout:{userId}:{timestamp}` - Individual workout logs

## Component Structure

```
src/
├── app/
│   ├── App.tsx                 # Main app entry with auth routing
│   ├── contexts/
│   │   └── AuthContext.tsx     # Auth state management
│   └── components/
│       ├── AuthScreen.tsx      # Login/signup UI
│       ├── Dashboard.tsx       # Main dashboard with tabs
│       ├── Profile.tsx         # User profile & stats
│       ├── QuestBoard.tsx      # Daily quest display
│       ├── WorkoutLogger.tsx   # Workout input form
│       ├── Leaderboard.tsx     # Global rankings
│       └── ui/                 # shadcn/ui components
```

## User Flows

### New User Journey
1. Land on auth screen
2. Sign up with email, password, username
3. Server creates user + initializes profile (Level 1, F-Rank, 100 mana, 10 strength)
4. Server generates first set of daily quests
5. User logs in automatically
6. Dashboard displays with profile stats and quests

### Workout Flow
1. Navigate to Workout tab
2. Select exercise type
3. Input reps, sets, duration, intensity
4. Preview estimated XP and mana cost
5. Submit workout
6. Server validates mana availability
7. Server calculates XP gain and checks for level-up
8. Server updates quest progress if applicable
9. User receives feedback (XP gained, level-up notification, confetti)
10. Profile refreshes automatically

### Quest Completion Flow
1. Complete workouts that match quest types
2. Quest progress bar fills automatically
3. Once target reached, "Claim Reward" button appears
4. Click to claim
5. Server awards XP
6. Check for level-up
7. Confetti celebration
8. Profile updates with new XP/level

## Design Decisions

### Why Key-Value Store?
- Simple data model suitable for prototyping
- No migrations required
- Fast reads/writes for real-time updates
- Prefix-based queries for leaderboard

### Authentication Strategy
- Email confirmation auto-enabled (no email server setup)
- Access tokens passed in Authorization headers
- Service role key used server-side for admin operations
- Public anon key used client-side for safe operations

### Mana as Resource Gate
- Prevents spam workout logging
- Encourages strategic rest periods
- Adds resource management gameplay
- Balances progression pacing

### Stat Allocation System
- Player agency in character building
- Multiple viable builds (mana-focused vs strength-focused)
- Permanent choices create investment
- Simple enough for first-time users

## Future Enhancements

### Planned Features
- Workout history view with charts
- Custom quest creation
- Guild/party system
- Equipment/inventory system
- Achievement badges
- Social features (friend requests, challenges)
- Weekly/monthly rankings
- Push notifications for quest resets
- Mobile responsive optimizations
- Dark/light mode toggle (currently dark only)

### Advanced Mechanics
- Skill trees
- Boss battles (special high-XP challenges)
- Crafting system (spend XP on power-ups)
- PvP challenges
- Seasonal events
- Prestige system (reset with bonuses)

## Deployment Notes

### Supabase Setup
1. User connects Supabase project via Make UI
2. Edge function auto-generated at `/supabase/functions/server/`
3. Deploy edge function from Make settings page
4. Environment variables managed by Supabase

### Required Environment Variables
- `SUPABASE_URL` - Supabase project URL (auto-injected)
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (auto-injected)
- `SUPABASE_ANON_KEY` - Public anon key (auto-injected)

## Testing Recommendations

### Manual Testing Checklist
- [ ] Sign up with new account
- [ ] Sign in with existing account
- [ ] Log workout and verify XP gain
- [ ] Verify mana depletion
- [ ] Regenerate mana
- [ ] Complete quest and claim reward
- [ ] Level up and allocate stats
- [ ] Check leaderboard updates
- [ ] Test all exercise types
- [ ] Verify daily quest reset (next day)

### Edge Cases to Test
- Insufficient mana for workout
- Quest already claimed
- Quest not yet complete
- Level-up with multiple levels gained
- Stat allocation with insufficient points
- Concurrent stat allocation

## Performance Considerations

- Real-time polling (15-30s intervals) for quests/profile
- Key-value prefix queries for leaderboard (top 100 limit)
- Client-side XP estimation to reduce server calls
- Debounced form inputs
- Optimistic UI updates with server reconciliation

## Security

- Row-level security not implemented (using service role key)
- Authorization via access token validation
- No PII collection beyond email/username
- Make environment not suitable for production-level security
- Consider Supabase RLS for production deployment

## Terminology Mapping

| Solo Leveling Term | App Implementation |
|-------------------|-------------------|
| Hunter | User/Player |
| Rank (E-Class, S-Class) | F → SS progression |
| Mana | Resource for workouts |
| Level | XP-based progression |
| Quests | Daily challenges |
| Strength | Combat stat (aesthetic) |
| Awakening | Account creation |

## Known Limitations

- No email verification emails (auto-confirmed)
- Single KV table (no relational queries)
- Leaderboard not real-time (30s polling)
- No workout history pagination
- No quest difficulty scaling
- Fixed daily quest pool (not randomized)
- No social features
- Desktop-first design (mobile needs optimization)

---

Built with Claude Code by Anthropic

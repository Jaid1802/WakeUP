# HUNTER SYSTEM CORE PROTECTION RULES
**(LOCKED FOUNDATION – DO NOT MODIFY WITHOUT VALIDATION)**

**Purpose:**
Create permanent system rules that future updates must respect. No feature, redesign, optimization, database update, or UI update should ever break these core principles.

━━━━━━━━━━━━━━━━━━
## RULE 1: PROGRESSION IS SACRED
━━━━━━━━━━━━━━━━━━
Never modify:
- XP Logic
- Level Logic
- Rank Logic
- Achievement Logic
- Quest Progress Logic

without validating:
`XP Gain` → `XP Storage` → `XP Display` → `Level Calculation` → `Reward Distribution`

If progression breaks: **STOP deployment.**

━━━━━━━━━━━━━━━━━━
## RULE 2: EVERY VISIBLE ELEMENT MUST HAVE PURPOSE
━━━━━━━━━━━━━━━━━━
No decorative-only components.
Every card, button, panel, icon, gate, quest, achievement, and system element must:
- Be interactive OR Provide useful information

Remove:
- ❌ Fake buttons
- ❌ Fake cards
- ❌ Placeholder content
- ❌ Dead UI

━━━━━━━━━━━━━━━━━━
## RULE 3: THE SYSTEM GUIDES THE HUNTER
━━━━━━━━━━━━━━━━━━
The Hunter should not decide everything. The System must:
- Recommend workouts
- Recommend exercises
- Generate quests
- Detect weaknesses
- Detect strengths
- Adapt progression

The app acts as a guide.

━━━━━━━━━━━━━━━━━━
## RULE 4: BEHAVIOR IS MORE IMPORTANT THAN ASSESSMENT
━━━━━━━━━━━━━━━━━━
Assessment creates the initial profile. Actual behavior creates the real profile.
System learns from:
- Completed Workouts
- Failed Workouts
- Completed Quests
- Skipped Quests
- Session Duration
- Preferred Categories
- Progress Trends

AI recommendations must evolve.

━━━━━━━━━━━━━━━━━━
## RULE 5: CORRECT TRACKING TYPES
━━━━━━━━━━━━━━━━━━
Never force all exercises into reps and sets.
- **Strength**: Sets + Reps
- **Isometric**: Time
- **Cardio**: Time / Distance
- **Stretching**: Hold Time
- **Yoga**: Pose / Session Completion
- **Skill Training**: Progression Milestones

━━━━━━━━━━━━━━━━━━
## RULE 6: EVERY FEATURE MUST CONNECT TO PROGRESSION
━━━━━━━━━━━━━━━━━━
Before adding a feature ask: Does it affect:
- XP
- Quests
- Gates
- Achievements
- Progress
- Motivation

If not: Reconsider adding it.

━━━━━━━━━━━━━━━━━━
## RULE 7: NO EMPTY SPACE
━━━━━━━━━━━━━━━━━━
Every screen must maximize usefulness. Avoid:
- ❌ Large empty areas
- ❌ Oversized containers
- ❌ Excessive scrolling

Prioritize:
- Progress
- Quests
- Gates
- Recommendations
- Achievements

━━━━━━━━━━━━━━━━━━
## RULE 8: BODYWEIGHT FIRST
━━━━━━━━━━━━━━━━━━
Daily Quests: Default to bodyweight exercises. No equipment required.
Equipment-based exercises only when:
- User owns equipment
- User selected equipment

━━━━━━━━━━━━━━━━━━
## RULE 9: SYSTEM STABILITY BEFORE FEATURES
━━━━━━━━━━━━━━━━━━
Never prioritize new features over stability. For every update:
1. Test existing systems.
2. Verify no regressions.
3. Deploy only if stable.

A stable Hunter System is better than 100 broken features.

━━━━━━━━━━━━━━━━━━
## RULE 10: NO CORE CHANGES WITHOUT REGRESSION TESTING
━━━━━━━━━━━━━━━━━━
Whenever changing: XP, Levels, Quests, Gates, Assessments, Exercise Database, User Profiles.
Run full regression tests. Verify:
- Existing functionality works
- Existing data remains intact
- Existing users are unaffected

━━━━━━━━━━━━━━━━━━
## RULE 11: DATABASE INTEGRITY
━━━━━━━━━━━━━━━━━━
Every exercise must have:
- Category
- Difficulty
- Tracking Type
- XP Formula
- Instructions
- Progression Path
- Target Muscles

No incomplete entries.

━━━━━━━━━━━━━━━━━━
## RULE 12: SYSTEM EVOLUTION CONTRACT
━━━━━━━━━━━━━━━━━━
Future updates may:
- Add content, exercises, workouts, achievements, UI improvements

Future updates may NOT:
- ❌ Break progression, saved data, quests, XP, gates, recommendations
- ❌ Change core logic without migration and validation

━━━━━━━━━━━━━━━━━━
## MANDATORY PRE-RELEASE CHECK
━━━━━━━━━━━━━━━━━━
Before every deployment:
- Functional Testing
- Regression Testing
- XP Testing
- Quest Testing
- Gate Testing
- Database Validation
- UI Validation
- Performance Validation

Release only if all checks pass.

**CORE STATUS: 🔒 LOCKED**
*Any future update must build upon these rules, not replace them.*

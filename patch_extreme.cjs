const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'src/app/data/schema.ts');
let schemaContent = fs.readFileSync(schemaPath, 'utf8');

// Update ProfileDTO to include trialsCleared
if (!schemaContent.includes('trialsCleared?: string[];')) {
  schemaContent = schemaContent.replace(
    /personalRecordsCount\?: number;/,
    `personalRecordsCount?: number;\n  trialsCleared?: string[];`
  );
}

// Update getNextRankRequirements
const newNextRankReqs = `export function getNextRankRequirements(currentRank: string): { level: number, workouts: number, streak?: number, prs?: number, trial?: string } | null {
  switch(currentRank) {
    case 'E': return { level: 20, workouts: 75, streak: 14 };
    case 'D': return { level: 40, workouts: 250, streak: 21, prs: 10 };
    case 'C': return { level: 60, workouts: 600, streak: 45, trial: 'Promotion Trial' };
    case 'B': return { level: 80, workouts: 1200, streak: 90, prs: 50, trial: 'Elite Trial' };
    case 'A': return { level: 100, workouts: 2500, streak: 180, prs: 100, trial: 'S-Rank Trial' };
    case 'S': return { level: 100, workouts: 5000, streak: 365, trial: 'National Hunter Trial' };
    default: return null;
  }
}`;

schemaContent = schemaContent.replace(/export function getNextRankRequirements[\s\S]*?\}\n\}/, newNextRankReqs);

// Update calculateRank
const newRankFunc = `export function calculateRank(
  level: number, 
  history?: WorkoutDTO[], 
  questsAssigned: number = 0, 
  questsCompleted: number = 0,
  prs: number = 0,
  trialsCleared: string[] = []
): string {
  if (typeof level !== 'number' || isNaN(level)) return 'E';

  const workoutCount = history?.length || 0;
  const streak = history ? calculateStreak(history) : 0;

  if (level >= 100 && workoutCount >= 5000 && streak >= 365 && trialsCleared.includes('National Hunter Trial')) return 'National Level';
  if (level >= 100 && workoutCount >= 2500 && streak >= 180 && prs >= 100 && trialsCleared.includes('S-Rank Trial')) return 'S';
  if (level >= 80 && workoutCount >= 1200 && streak >= 90 && prs >= 50 && trialsCleared.includes('Elite Trial')) return 'A';
  if (level >= 60 && workoutCount >= 600 && streak >= 45 && trialsCleared.includes('Promotion Trial')) return 'B';
  if (level >= 40 && workoutCount >= 250 && streak >= 21 && prs >= 10) return 'C';
  if (level >= 20 && workoutCount >= 75 && streak >= 14) return 'D';
  
  return 'E';
}`;

schemaContent = schemaContent.replace(/export function calculateRank\([\s\S]*?return 'E';\n\}/, newRankFunc);

fs.writeFileSync(schemaPath, schemaContent);

// Also need to update the backend index.ts to match this rank logic
const backendFile = path.join(__dirname, 'supabase/functions/make-server-fa0e873c/index.ts');
let backendContent = fs.readFileSync(backendFile, 'utf8');

const newBackendRankFunc = `function calculateRank(
  level: number, 
  history: any[] = [], 
  questsAssigned: number = 0, 
  questsCompleted: number = 0,
  prs: number = 0,
  trialsCleared: string[] = []
): string {
  if (typeof level !== 'number' || isNaN(level)) return 'E';

  const workoutCount = history?.length || 0;
  const streak = calculateStreak(history);

  if (level >= 100 && workoutCount >= 5000 && streak >= 365 && trialsCleared.includes('National Hunter Trial')) return 'National Level';
  if (level >= 100 && workoutCount >= 2500 && streak >= 180 && prs >= 100 && trialsCleared.includes('S-Rank Trial')) return 'S';
  if (level >= 80 && workoutCount >= 1200 && streak >= 90 && prs >= 50 && trialsCleared.includes('Elite Trial')) return 'A';
  if (level >= 60 && workoutCount >= 600 && streak >= 45 && trialsCleared.includes('Promotion Trial')) return 'B';
  if (level >= 40 && workoutCount >= 250 && streak >= 21 && prs >= 10) return 'C';
  if (level >= 20 && workoutCount >= 75 && streak >= 14) return 'D';
  
  return 'E';
}`;

backendContent = backendContent.replace(/function calculateRank\([\s\S]*?return 'E';\n\}/, newBackendRankFunc);

// Fix calculateRank calls in backend
backendContent = backendContent.replace(
  /profile\.rank = calculateRank\(profile\.level, h, profile\.lifetimeQuestsAssigned, profile\.lifetimeQuestsCompleted, profile\.personalRecordsCount\);/g,
  'profile.rank = calculateRank(profile.level, h, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount, profile.trialsCleared);'
);

backendContent = backendContent.replace(
  /profile\.rank = calculateRank\(profile\.level, hW, profile\.lifetimeQuestsAssigned, profile\.lifetimeQuestsCompleted, profile\.personalRecordsCount\);/g,
  'profile.rank = calculateRank(profile.level, hW, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount, profile.trialsCleared);'
);

// Assessment fixes: the user requested: "Assessment determines: Starting Level (1-10), Initial Rank, Title. Assessment must NOT directly reward age."
// Let's modify the assessment logic to remove any age impact on score.
// "Focus on: Activity Level, Fitness Level, Training Frequency, Consistency Potential"
// Find calculateFitnessScore
const oldFitnessScore = /function calculateFitnessScore\(payload: any\): number \{[\s\S]*?return score;\n\}/;
const newFitnessScore = `function calculateFitnessScore(payload: any): number {
  let score = 0;
  
  const activityMultipliers: Record<string, number> = {
    'Sedentary': 0,
    'Lightly Active': 10,
    'Moderately Active': 25,
    'Very Active': 40,
    'Extra Active': 50
  };
  score += activityMultipliers[payload.activityLevel] || 0;
  
  const fitnessLevelMultipliers: Record<string, number> = {
    'Beginner': 0,
    'Intermediate': 20,
    'Advanced': 40
  };
  score += fitnessLevelMultipliers[payload.fitnessLevel] || 0;
  
  if (payload.workoutsPerWeek >= 5) score += 30;
  else if (payload.workoutsPerWeek >= 3) score += 15;
  else if (payload.workoutsPerWeek >= 1) score += 5;
  
  return score;
}`;
if (backendContent.match(oldFitnessScore)) {
  backendContent = backendContent.replace(oldFitnessScore, newFitnessScore);
}

fs.writeFileSync(backendFile, backendContent);

// Patch Profile.tsx to show trials
const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

const trialUi = `
                {/* Trial Req */}
                {nextRankReqs.trial && (
                  <div className={\`flex justify-between items-center p-2 rounded \${(safeProfile.trialsCleared || []).includes(nextRankReqs.trial) ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}\`}>
                    <span>Trial Requirement</span>
                    <span className="flex items-center gap-1">{(safeProfile.trialsCleared || []).includes(nextRankReqs.trial) ? 'Cleared' : 'Locked'}</span>
                  </div>
                )}`;

// Replace questRate UI with Trial UI in Profile.tsx
profileContent = profileContent.replace(
  /\{\/\* Quest Rate Req \*\/\}.*?\{\/\* PRs Req \*\/\}/s,
  `{/* PRs Req */}
                {nextRankReqs.prs && (
                  <div className={\`flex justify-between items-center p-2 rounded \${prsCount >= nextRankReqs.prs ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                    <span>Hunter Records</span>
                    <span>{prsCount} / {nextRankReqs.prs}</span>
                  </div>
                )}
                ${trialUi}`
);

fs.writeFileSync(profilePath, profileContent);

console.log('Patched system successfully');

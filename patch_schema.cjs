const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'src/app/data/schema.ts');
let schemaContent = fs.readFileSync(schemaPath, 'utf8');

// 1. Update ProfileDTO
schemaContent = schemaContent.replace(
  /export interface ProfileDTO {([\s\S]*?)createdAt: string;\n}/,
  `export interface ProfileDTO {$1createdAt: string;
  lifetimeQuestsAssigned?: number;
  lifetimeQuestsCompleted?: number;
  personalRecordsCount?: number;
}`
);

// 2. Update getXPRequiredForLevel
const oldXpFunc = /const XP_PER_LEVEL[\s\S]*?return required;\n}/;
const newXpFunc = `export function getXPRequiredForLevel(level: number): number {
  if (typeof level !== 'number' || isNaN(level)) return 100;
  
  if (level <= 20) {
    return Math.floor(100 * Math.pow(1.15, level - 1));
  } else if (level <= 40) {
    const base = 3000;
    return Math.floor(base + (level - 20) * 600 * Math.pow(1.05, level - 20));
  } else if (level <= 60) {
    const base = 15000;
    return Math.floor(base + (level - 40) * 1500 * Math.pow(1.06, level - 40));
  } else if (level <= 80) {
    const base = 50000;
    return Math.floor(base + (level - 60) * 3500 * Math.pow(1.07, level - 60));
  } else if (level <= 100) {
    const base = 150000;
    return Math.floor(base + (level - 80) * 8000 * Math.pow(1.08, level - 80));
  } else {
    const base = 500000;
    return Math.floor(base + (level - 100) * 25000 * Math.pow(1.1, level - 100));
  }
}`;
schemaContent = schemaContent.replace(oldXpFunc, newXpFunc);

// 3. Update calculateRank
const oldRankFunc = /export function calculateRank\(level: number\): string {[\s\S]*?return 'F';\n}/;
const newRankFunc = `export function calculateRank(
  level: number, 
  history?: WorkoutDTO[], 
  questsAssigned: number = 0, 
  questsCompleted: number = 0,
  prs: number = 0
): string {
  if (typeof level !== 'number' || isNaN(level)) return 'E';

  const workoutCount = history?.length || 0;
  const streak = history ? calculateStreak(history) : 0;
  const questCompletionRate = questsAssigned > 0 ? questsCompleted / questsAssigned : 0;

  if (level >= 100 && workoutCount >= 1000 && streak >= 60 && prs >= 20) return 'National Level';
  if (level >= 96 && workoutCount >= 500 && streak >= 30 && questCompletionRate >= 0.8) return 'S';
  if (level >= 81 && workoutCount >= 300 && prs >= 5) return 'A';
  if (level >= 61 && workoutCount >= 150 && streak >= 14) return 'B';
  if (level >= 41 && workoutCount >= 75 && questCompletionRate >= 0.6) return 'C';
  if (level >= 21 && workoutCount >= 25) return 'D';
  
  return 'E';
}

export function getNextRankRequirements(currentRank: string): { level: number, workouts: number, streak?: number, questRate?: number, prs?: number } | null {
  switch(currentRank) {
    case 'E': return { level: 21, workouts: 25 };
    case 'D': return { level: 41, workouts: 75, questRate: 0.6 };
    case 'C': return { level: 61, workouts: 150, streak: 14 };
    case 'B': return { level: 81, workouts: 300, prs: 5 };
    case 'A': return { level: 96, workouts: 500, streak: 30, questRate: 0.8 };
    case 'S': return { level: 100, workouts: 1000, streak: 60, prs: 20 };
    default: return null;
  }
}`;
schemaContent = schemaContent.replace(oldRankFunc, newRankFunc);

fs.writeFileSync(schemaPath, schemaContent);
console.log('Updated schema.ts');

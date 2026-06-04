import { EXERCISES } from './exerciseData';

// ==========================================
// DATA CONTRACT: SUPABASE KV STORE
// ==========================================

export interface ProfileDTO {
  id: string;
  username: string;
  email: string;
  level: number;
  xp: number;
  calories: number;
  maxCalories: number;
  strength: number;
  statPoints: number;
  onboarded: boolean;
  height: number | null;
  weight: number | null;
  target: string | null;
  rank?: string;
  title?: string;
  createdAt: string;
  lifetimeQuestsAssigned?: number;
  lifetimeQuestsCompleted?: number;
  personalRecordsCount?: number;
  trialsCleared?: string[];
  jobClass?: string;
  jobWorkoutCount?: number;
  achievements?: string[];
}

export interface WorkoutDTO {
  id: string;
  exercise: string;
  reps: number;
  sets: number;
  duration: number;
  intensity: number;
  xpGained: number;
  calorieCost?: number;
  timestamp: string; // ISO String
}

export interface QuestDTO {
  id: number;
  name: string;
  description: string;
  target: number;
  progress: number;
  type: string;
  reward: number;
  completed: boolean;
}

// ==========================================
// COMPUTED / DERIVED VALUES (FRONTEND ONLY)
// ==========================================

export function getXPRequiredForLevel(level: number): number {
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
}

export function calculateRank(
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
}

export function getNextRankRequirements(currentRank: string): { level: number, workouts: number, streak?: number, prs?: number, trial?: string } | null {
  switch(currentRank) {
    case 'E': return { level: 20, workouts: 75, streak: 14 };
    case 'D': return { level: 40, workouts: 250, streak: 21, prs: 10 };
    case 'C': return { level: 60, workouts: 600, streak: 45, trial: 'Promotion Trial' };
    case 'B': return { level: 80, workouts: 1200, streak: 90, prs: 50, trial: 'Elite Trial' };
    case 'A': return { level: 100, workouts: 2500, streak: 180, prs: 100, trial: 'S-Rank Trial' };
    case 'S': return { level: 100, workouts: 5000, streak: 365, trial: 'National Hunter Trial' };
    default: return null;
  }
}

export function calculateStreak(history: WorkoutDTO[]): number {
  if (!Array.isArray(history) || history.length === 0) return 0;

  // Sort timestamps descending
  const dates = history
    .map(w => w.timestamp.split('T')[0])
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  // Remove duplicates
  const uniqueDates = Array.from(new Set(dates));
  
  if (uniqueDates.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let currentDate = new Date(uniqueDates[0]);
  currentDate.setHours(0, 0, 0, 0);

  // If the last workout was not today or yesterday, streak is broken.
  const diffDaysFromToday = Math.floor((today.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDaysFromToday > 1) {
    return 0;
  }

  // Count consecutive days
  streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = currentDate;
    currentDate = new Date(uniqueDates[i]);
    currentDate.setHours(0, 0, 0, 0);

    const diff = Math.floor((prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function computeAttributes(profile: ProfileDTO | null, history: WorkoutDTO[]) {
  if (!profile) {
    return { STR: 10, AGI: 10, END: 10, VIT: 10, WILL: 10 };
  }

  const baseStat = Math.floor(profile.level * 1.5) + 10;
  let strBonus = 0;
  let agiBonus = 0;
  let endBonus = 0;
  
  if (Array.isArray(history)) {
    history.forEach(workout => {
      const ex = EXERCISES.find(e => e.id === workout.exercise);
      if (ex) {
        if (['strength', 'power'].includes(ex.category || '')) strBonus += Math.floor((workout.xpGained || 0) / 40);
        if (['cardio', 'plyometric'].includes(ex.category || '')) agiBonus += Math.floor((workout.xpGained || 0) / 40);
        if (workout.duration > 15) endBonus += Math.floor(workout.duration / 15);
      }
    });
  }

  return {
    STR: baseStat + strBonus + (profile.strength - 10), // Adjust if they allocated points
    AGI: baseStat + agiBonus,
    END: baseStat + endBonus,
    VIT: baseStat + Math.floor((history?.length || 0) / 2),
    WILL: baseStat + profile.level * 2,
  };
}

export function calculatePowerLevel(attributes: Record<string, number>): number {
  return Object.values(attributes).reduce((a, b) => a + b, 0);
}

export function calculateDailyCalories(age: number, weightKg: number, heightCm: number, activityLevel: string, goal: string): number {
  // BMR (Mifflin-St Jeor Equation)
  // Men: (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
  const bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5;

  let activityMultiplier = 1.2;
  switch (activityLevel) {
    case 'Sedentary': activityMultiplier = 1.2; break;
    case 'Occasionally Active': activityMultiplier = 1.375; break;
    case 'Moderately Active': activityMultiplier = 1.55; break;
    case 'Very Active': activityMultiplier = 1.725; break;
  }

  const tdee = bmr * activityMultiplier;

  let goalAdjustment = 0;
  switch (goal) {
    case 'Lose Fat': goalAdjustment = -500; break;
    case 'Gain Muscle': goalAdjustment = 500; break;
    case 'Increase Strength': goalAdjustment = 250; break;
    case 'Improve Endurance': goalAdjustment = 0; break;
    case 'General Fitness': goalAdjustment = 0; break;
  }

  return Math.max(1200, Math.round(tdee + goalAdjustment));
}


// ==========================================
// JOB & ACHIEVEMENT SYSTEM
// ==========================================

export const JOB_EVOLUTION_TREE: Record<string, { base: string, elite: string, monarch: string, icon: string, focus: string }> = {
  'Warrior': { base: 'Warrior', elite: 'Berserker', monarch: 'Monarch of Strength', icon: '⚔️', focus: 'Strength' },
  'Ranger': { base: 'Ranger', elite: 'Wind Runner', monarch: 'Monarch of Speed', icon: '🏃', focus: 'Cardio & Endurance' },
  'Calisthenics Hunter': { base: 'Calisthenics Hunter', elite: 'Gravity Master', monarch: 'Monarch of Body Control', icon: '🤸', focus: 'Bodyweight Skills' },
  'Iron Hunter': { base: 'Iron Hunter', elite: 'Titan', monarch: 'Monarch of Power', icon: '🏋️', focus: 'Weight Training' },
  'Hybrid Hunter': { base: 'Hybrid Hunter', elite: 'Battle Master', monarch: 'Monarch of Evolution', icon: '⚡', focus: 'Balanced Growth' }
};

export const ACHIEVEMENTS: Record<string, { xp: number, desc: string }> = {
  'Class Awakened': { xp: 1000, desc: 'Unlock First Job' },
  'Path Chosen': { xp: 2000, desc: 'Complete First Job Trial' },
  'Elite Evolution': { xp: 5000, desc: 'Unlock Second Job' },
  'Master of One Path': { xp: 3000, desc: 'Complete 100 Workouts in your Job Class' },
  'Legend of the Class': { xp: 10000, desc: 'Complete 500 Workouts in your Job Class' },
  'S-Rank Ascension': { xp: 25000, desc: 'Unlock Final Job' },
  'Monarch Candidate': { xp: 50000, desc: 'Reach Level 100' },
  'True Monarch': { xp: 100000, desc: 'Unlock Final Evolution' }
};

export function getJobEvolution(baseJob: string, level: number): { current: string, next: string | null, progress: number } {
  const tree = JOB_EVOLUTION_TREE[baseJob];
  if (!tree) return { current: 'None', next: null, progress: 0 };

  if (level >= 100) {
    return { current: tree.monarch, next: null, progress: 100 };
  } else if (level >= 60) {
    // Elite -> Monarch progress (Level 60 to 100)
    const p = Math.min(100, Math.floor(((level - 60) / 40) * 100));
    return { current: tree.elite, next: tree.monarch, progress: p };
  } else {
    // Base -> Elite progress (Level 25 to 60)
    const p = Math.min(100, Math.floor(((level - 25) / 35) * 100));
    return { current: tree.base, next: tree.elite, progress: p };
  }
}

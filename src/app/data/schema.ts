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
  mana: number;
  maxMana: number;
  strength: number;
  statPoints: number;
  onboarded: boolean;
  height: number | null;
  weight: number | null;
  target: string | null;
  createdAt: string;
}

export interface WorkoutDTO {
  id: string;
  exercise: string;
  reps: number;
  sets: number;
  duration: number;
  intensity: number;
  xpGained: number;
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

const XP_PER_LEVEL = [100, 150, 200, 300, 450, 650, 900, 1200, 1600, 2100];

export function getXPRequiredForLevel(level: number): number {
  if (typeof level !== 'number' || isNaN(level)) return 2100;
  if (level < 10) return XP_PER_LEVEL[level] || 2100;
  return Math.floor(2100 + (level - 9) * 500);
}

export function calculateRank(level: number): string {
  if (typeof level !== 'number' || isNaN(level)) return 'F';
  if (level >= 120) return 'SS';
  if (level >= 90) return 'S';
  if (level >= 70) return 'A';
  if (level >= 50) return 'B';
  if (level >= 35) return 'C';
  if (level >= 20) return 'D';
  if (level >= 10) return 'E';
  return 'F';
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

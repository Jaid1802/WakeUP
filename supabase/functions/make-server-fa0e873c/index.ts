/// <reference path="./deno.d.ts" />
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
// @ts-ignore
import { GoogleGenAI } from "npm:@google/genai";
import * as kv from "./kv_store.ts";

const app = new Hono();
async function getWorkoutHistory(userId: string) {
  const keys = await kv.list(`workout:${userId}:`);
  const workouts = [];
  for (const key of keys) {
    workouts.push(await kv.get(key));
  }
  return workouts;
}

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to get authenticated user
async function getAuthenticatedUser(authHeader: string | null) {
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

// Game constants


function getXPRequiredForLevel(level: number): number {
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


function calculateDailyCalories(age: number, weightKg: number, heightCm: number, activityLevel: string, goal: string): number {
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
  }
  return Math.max(1200, Math.round(tdee + goalAdjustment));
}

function calculateStreak(history: any[]): number {
  if (!Array.isArray(history) || history.length === 0) return 0;
  const dates = history.map(w => w.timestamp.split('T')[0]).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const uniqueDates = Array.from(new Set(dates));
  if (uniqueDates.length === 0) return 0;
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let currentDate = new Date(uniqueDates[0]);
  currentDate.setHours(0, 0, 0, 0);
  const diffToday = Math.floor((today.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffToday > 1) return 0;
  streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = currentDate;
    currentDate = new Date(uniqueDates[i]);
    currentDate.setHours(0, 0, 0, 0);
    const diff = Math.floor((prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

function calculateRank(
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
}

// Base XP values for all exercises (from workout.cool-inspired database)
const BASE_XP_MAP: Record<string, number> = {
  // Chest
  'pushups': 2, 'diamond-pushups': 3, 'wide-pushups': 2, 'decline-pushups': 3,
  'barbell-bench-press': 4, 'dumbbell-bench-press': 4, 'dumbbell-flyes': 3,
  'incline-dumbbell-press': 4, 'band-chest-press': 2,
  // Back
  'pullups': 4, 'chin-ups': 4, 'barbell-rows': 4, 'dumbbell-rows': 3,
  'deadlift': 5, 'band-pull-apart': 1.5, 'inverted-rows': 3, 'kettlebell-swing': 3.5,
  // Shoulders
  'overhead-press': 3, 'overhead': 3, 'dumbbell-shoulder-press': 3,
  'lateral-raises': 2, 'front-raises': 2, 'face-pulls': 2,
  'arnold-press': 3.5, 'pike-pushups': 3,
  // Biceps
  'barbell-curls': 2.5, 'dumbbell-curls': 2.5, 'hammer-curls': 2.5,
  'concentration-curls': 2.5, 'band-curls': 2,
  // Triceps
  'dips': 3.5, 'tricep-kickbacks': 2, 'skull-crushers': 3,
  'overhead-tricep-extension': 2.5, 'close-grip-pushups': 2.5,
  // Legs - Quads
  'squats': 2, 'barbell-squat': 5, 'front-squat': 5, 'goblet-squat': 3,
  'lunges': 2.5, 'bulgarian-split-squat': 3.5, 'dumbbell-lunges': 3,
  'jump-squats': 3, 'wall-sit': 1.5,
  // Legs - Hamstrings & Glutes
  'romanian-deadlift': 4, 'dumbbell-rdl': 3, 'hip-thrusts': 3,
  'glute-bridge': 2, 'kettlebell-deadlift': 3,
  // Calves
  'calf-raises': 1.5, 'dumbbell-calf-raises': 2,
  // Core
  'plank': 1, 'side-plank': 1.5, 'russian-twists': 2,
  'hanging-leg-raises': 3, 'mountain-climbers': 2, 'dead-bug': 1.5,
  'plate-russian-twist': 2.5,
  // Forearms
  'wrist-curls': 1.5, 'farmers-walk': 2.5,
  // Full Body
  'burpees': 3.5, 'clean-and-press': 4.5, 'thrusters': 4, 'turkish-getup': 4,
  // Cardio
  'running': 1.5, 'jumping-jacks': 1.5, 'high-knees': 2, 'jump-rope': 2,
  'box-jumps': 3, 'sprints': 3, 'battle-ropes': 2.5,
  // Legacy aliases
  'bench': 4, 'rows': 3, 'cardio': 1.5,
};

// Maps exercise IDs to quest types for backward-compatible quest progress
const EXERCISE_QUEST_MAP: Record<string, string> = {
  'pushups': 'pushups', 'diamond-pushups': 'pushups', 'wide-pushups': 'pushups',
  'decline-pushups': 'pushups', 'pike-pushups': 'pushups', 'close-grip-pushups': 'pushups',
  'squats': 'squats', 'barbell-squat': 'squats', 'front-squat': 'squats',
  'goblet-squat': 'squats', 'lunges': 'squats', 'bulgarian-split-squat': 'squats',
  'dumbbell-lunges': 'squats', 'jump-squats': 'squats',
  'running': 'running', 'jumping-jacks': 'running', 'high-knees': 'running',
  'jump-rope': 'running', 'sprints': 'running',
};


function getQuestType(exercise: string): string | null {
  return EXERCISE_QUEST_MAP[exercise.toLowerCase()] || null;
}

// Health check endpoint
app.get("/make-server-fa0e873c/health", (c: any) => {
  return c.json({ status: "ok" });
});

// Signup endpoint
app.post("/make-server-fa0e873c/signup", async (c: any) => {
  try {
    const { email, password, username } = await c.req.json();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { username },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Initialize user profile in kv store
    const userId = data.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      username,
      email,
      level: 1,
      xp: 0,
      calories: 2000,
      maxCalories: 2000,
      strength: 10,
      statPoints: 0,
      onboarded: false,
      height: null,
      weight: null,
      target: null,
      createdAt: new Date().toISOString()
    });

    // Initialize daily quests
    const today = new Date().toISOString().split('T')[0];
    await kv.set(`quests:${userId}:${today}`, [
      { id: 1, name: 'Morning Warrior', description: 'Complete 20 pushups', target: 20, progress: 0, type: 'pushups', reward: 25, completed: false },
      { id: 2, name: 'Leg Day', description: 'Complete 30 squats', target: 30, progress: 0, type: 'squats', reward: 25, completed: false },
      { id: 3, name: 'Cardio Challenge', description: 'Run for 15 minutes', target: 15, progress: 0, type: 'running', reward: 25, completed: false }
    ]);

    return c.json({ success: true, userId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.log(`Signup error during user creation: ${message}`);
    return c.json({ error: message }, 500);
  }
});

// Get user profile
app.get("/make-server-fa0e873c/profile", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    let profile = await kv.get(`user:${user.id}`);
    if (!profile) {
      profile = {
        id: user.id,
        username: user.user_metadata?.username || user.email?.split('@')[0] || 'Hunter',
        email: user.email,
        level: 1,
        xp: 0,
        calories: 2000,
        maxCalories: 2000,
        strength: 10,
        statPoints: 0,
        onboarded: false,
        height: null,
        weight: null,
        target: null,
        createdAt: new Date().toISOString()
      };
      await kv.set(`user:${user.id}`, profile);
      console.log(`[PROFILE_CREATED] Successfully initialized profile for ${user.id}`);
    }

    return c.json(profile);
  } catch (error: any) {
    console.error(`[PROFILE_CREATION_ERROR] Failed to fetch or create profile for ${user.id}:`, error.message || error);
    return c.json({ error: 'Failed to load profile data' }, 500);
  }
});

// Onboard user profile (demographics and awakening assessment)
app.post("/make-server-fa0e873c/profile/onboard", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const payload = await c.req.json();
  const profile = await kv.get(`user:${user.id}`);
  
  if (!profile) return c.json({ error: 'Profile not found' }, 404);

  // Update demographics and awakening stats
  profile.age = payload.age;
  profile.height = payload.height;
  profile.weight = payload.weight;
  profile.target = payload.objective;
  profile.activityLevel = payload.activityLevel;
  profile.obstacle = payload.obstacle;
  profile.days = payload.days;
  profile.fitnessLevel = payload.fitnessLevel;
  profile.injuries = payload.injuries;
  profile.injuryDetails = payload.injuryDetails;
  
  
  // Game stats from assessment
    profile.level = payload.level;
  profile.powerScore = payload.powerScore;
  profile.title = payload.title;
  
  const dailyCals = calculateDailyCalories(
    payload.age || 25, 
    payload.weight || 75, 
    payload.height || 175, 
    payload.activityLevel || 'Moderately Active', 
    payload.objective || 'General Fitness'
  );
  profile.maxCalories = dailyCals;
  profile.calories = dailyCals;

  
  // Give them a starting XP based on level so they don't instantly derank
  profile.xp = 0; 
  profile.onboarded = true;

  await kv.set(`user:${user.id}`, profile);

  // Update daily quests based on assessment
  const today = new Date().toISOString().split('T')[0];
  let quests = [
    { id: 1, name: 'Complete 1 Strength Workout', description: 'Any strength training exercise', target: 1, progress: 0, type: 'strength', reward: 300, completed: false },
    { id: 2, name: 'Complete 3 Sets of Push-Ups', description: 'Bodyweight training', target: 1, progress: 0, type: 'pushups', reward: 350, completed: false },
    { id: 3, name: 'Run 2 km', description: 'Cardio training', target: 1, progress: 0, type: 'running', reward: 250, completed: false }
  ];

  if (payload.objective === 'Lose Fat') {
    quests[0] = { id: 1, name: 'Burn 300 Calories', description: 'High intensity cardio', target: 1, progress: 0, type: 'cardio', reward: 300, completed: false };
  } else if (payload.objective === 'Gain Muscle' || payload.objective === 'Increase Strength') {
    quests[1] = { id: 2, name: 'Lift Heavy Weights', description: 'Complete a barbell workout', target: 1, progress: 0, type: 'strength', reward: 350, completed: false };
  }

  await kv.set(`quests:${user.id}:${today}`, quests);
    const profileQ = await kv.get(`user:${user.id}`);
    if (profileQ) {
      profileQ.lifetimeQuestsAssigned = (profileQ.lifetimeQuestsAssigned || 0) + quests.length;
      await kv.set(`user:${user.id}`, profileQ);
    }

  return c.json(profile);
});


// Job Selection / Evolution Endpoint
app.post("/make-server-fa0e873c/profile/job", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { action, jobClass } = await c.req.json();
  const profile = await kv.get(`user:${user.id}`);
  if (!profile) return c.json({ error: 'Profile not found' }, 404);

  let successMsg = '';

  if (action === 'first_job') {
    if (profile.level < 25 || profile.rank === 'E' || profile.rank === 'D') return c.json({ error: 'Requirements not met' }, 400);
    profile.jobClass = jobClass;
    profile.jobWorkoutCount = 0;
    grantAchievement(profile, 'Class Awakened');
    grantAchievement(profile, 'Path Chosen');
    successMsg = `First Job ${jobClass} Awakened!`;
  } else if (action === 'elite_job') {
    if (profile.level < 60 || !profile.jobClass) return c.json({ error: 'Requirements not met' }, 400);
    grantAchievement(profile, 'Elite Evolution');
    successMsg = `Elite Class Awakened!`;
  } else if (action === 'final_job') {
    if (profile.level < 100 || !profile.jobClass) return c.json({ error: 'Requirements not met' }, 400);
    grantAchievement(profile, 'S-Rank Ascension');
    grantAchievement(profile, 'True Monarch');
    successMsg = `Final Evolution Awakened!`;
  }

  // Level up check in case achievement XP pushed them over
  let leveledUp = false;
  const levelsGained = [];
  while (profile.xp >= getXPRequiredForLevel(profile.level)) {
    profile.xp -= getXPRequiredForLevel(profile.level);
    profile.level += 1;
    profile.statPoints += 3;
    if (profile.level === 100) grantAchievement(profile, 'Monarch Candidate');
    leveledUp = true;
    levelsGained.push(profile.level);
  }

  const hW = await getWorkoutHistory(user.id);
  profile.rank = calculateRank(profile.level, hW, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount, profile.trialsCleared);
  
  await kv.set(`user:${user.id}`, profile);
  return c.json({ success: true, message: successMsg, leveledUp, levelsGained, profile });
});


// Update user stats (after level up)
app.post("/make-server-fa0e873c/profile/stats", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { manaBoost, strengthBoost } = await c.req.json();
  const profile = await kv.get(`user:${user.id}`);

  if (!profile) return c.json({ error: 'Profile not found' }, 404);
  if (profile.statPoints < (manaBoost + strengthBoost)) {
    return c.json({ error: 'Not enough stat points' }, 400);
  }

  // Removed stat-based mana/calorie boost
  profile.strength += strengthBoost;
  profile.statPoints -= (manaBoost + strengthBoost);

  await kv.set(`user:${user.id}`, profile);
  return c.json(profile);
});

// Get daily quests
app.get("/make-server-fa0e873c/quests", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const today = new Date().toISOString().split('T')[0];
  let quests = await kv.get(`quests:${user.id}:${today}`);

  if (!quests) {
    // Generate new daily quests
    quests = [
      { id: 1, name: 'Complete 1 Strength Workout', description: 'Any strength training exercise', target: 1, progress: 0, type: 'strength', reward: 300, completed: false },
      { id: 2, name: 'Complete 3 Sets of Push-Ups', description: 'Bodyweight training', target: 1, progress: 0, type: 'pushups', reward: 350, completed: false },
      { id: 3, name: 'Run 2 km', description: 'Cardio training', target: 1, progress: 0, type: 'running', reward: 250, completed: false }
    ];
    await kv.set(`quests:${user.id}:${today}`, quests);
    const profileQ = await kv.get(`user:${user.id}`);
    if (profileQ) {
      profileQ.lifetimeQuestsAssigned = (profileQ.lifetimeQuestsAssigned || 0) + quests.length;
      await kv.set(`user:${user.id}`, profileQ);
    }
  }

  return c.json(quests);
});

// Claim quest reward
app.post("/make-server-fa0e873c/quests/:questId/claim", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const questId = parseInt(c.req.param('questId'));
  const today = new Date().toISOString().split('T')[0];
  const quests = await kv.get(`quests:${user.id}:${today}`);

  if (!quests) return c.json({ error: 'Quests not found' }, 404);

  const quest = quests.find((q: any) => q.id === questId);
  if (!quest) return c.json({ error: 'Quest not found' }, 404);
  if (quest.completed) return c.json({ error: 'Quest already claimed' }, 400);

  quest.completed = true;
  quest.progress = quest.target; // Force completion

  // Award XP
  const profile = await kv.get(`user:${user.id}`);
  profile.xp += quest.reward;
  profile.lifetimeQuestsCompleted = (profile.lifetimeQuestsCompleted || 0) + 1;

  // Check if all quests completed today
  let allCompleted = quests.every((q: any) => q.completed);
  let bonusAwarded = false;
  
  if (allCompleted) {
    const hasBonus = quests.find((q: any) => q.bonusAwarded);
    if (!hasBonus) {
       quests[0].bonusAwarded = true; // Flag it
       profile.xp += 1000;
       bonusAwarded = true;
       grantAchievement(profile, 'Daily Quests Cleared');
    }
  }

  await kv.set(`quests:${user.id}:${today}`, quests);


  // Check for level up
  let leveledUp = false;
  while (profile.xp >= getXPRequiredForLevel(profile.level)) {
    profile.xp -= getXPRequiredForLevel(profile.level);
    profile.level += 1;
    profile.statPoints += 3;
    if (profile.level === 100) grantAchievement(profile, 'Monarch Candidate');
    leveledUp = true;
  }

  const h = await getWorkoutHistory(user.id);
  profile.rank = calculateRank(profile.level, h, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount, profile.trialsCleared);
  await kv.set(`user:${user.id}`, profile);
  return c.json({ success: true, leveledUp, profile });
});

import { EXERCISES as EXERCISE_DB } from "./exercise_db.ts";

function calculateWorkoutXP(exerciseId: string, duration: number, intensity: number): { xp: number, calories: number } {
  const exerciseDef = EXERCISE_DB.find((e: any) => e.id === exerciseId);
  if (!exerciseDef) return { xp: 50, calories: 100 }; // Fallback

  const caloriesBurned = Math.round(exerciseDef.caloriesPerMinute * duration * intensity);
  const xpGained = Math.round(caloriesBurned * exerciseDef.xpMultiplier);
  return { xp: xpGained, calories: caloriesBurned };
}

// Log workout
app.post("/make-server-fa0e873c/workouts", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { exercise, reps, sets, duration, intensity } = await c.req.json();

  
  // Calculate XP and calorie cost
  const { xp: xpGained, calories: calorieCost } = calculateWorkoutXP(exercise, duration, intensity);

  const profile = await kv.get(`user:${user.id}`);
  if (profile.calories < calorieCost) {
    return c.json({ error: 'Not enough calories available', required: calorieCost, current: profile.calories }, 400);
  }

  profile.calories -= calorieCost;
  profile.xp += xpGained;
  
  // PR check logic
  let isPR = false;
  const history = await getWorkoutHistory(user.id);
  const exerciseHistory = history.filter((w: any) => w.exercise === exercise);
  if (exerciseHistory.length > 0) {
    const maxVolume = Math.max(...exerciseHistory.map((w: any) => (w.reps || 0) * (w.intensity || 1) * (w.sets || 1)));
    const currentVolume = (reps || 0) * (intensity || 1) * (sets || 1);
    if (currentVolume > maxVolume) isPR = true;
  } else {
    isPR = true; // First time doing it is a PR
  }
  
  if (isPR) {
    profile.personalRecordsCount = (profile.personalRecordsCount || 0) + 1;
  }

  if (profile.jobClass) {
    profile.jobWorkoutCount = (profile.jobWorkoutCount || 0) + 1;
    if (profile.jobWorkoutCount === 100) grantAchievement(profile, 'Master of One Path');
    if (profile.jobWorkoutCount === 500) grantAchievement(profile, 'Legend of the Class');
  }



  // Check for level up
  let leveledUp = false;
  const levelsGained = [];
  while (profile.xp >= getXPRequiredForLevel(profile.level)) {
    profile.xp -= getXPRequiredForLevel(profile.level);
    profile.level += 1;
    profile.statPoints += 3;
    if (profile.level === 100) grantAchievement(profile, 'Monarch Candidate');
    leveledUp = true;
    levelsGained.push(profile.level);
  }

  
  
  // Streak Bonus Logic
  let streakBonus = 0;
  const historyRaw = await kv.getByPrefix(`workout:${user.id}:`);
  if (historyRaw) {
    const dates = historyRaw.map(w => w.timestamp.split('T')[0]).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    const uniqueDates = Array.from(new Set(dates));
    const todayStr = new Date().toISOString().split('T')[0];
    if (!uniqueDates.includes(todayStr)) {
       // Workout is happening today. Check if there are previous days
       let streak = 1;
       let curr = new Date();
       for(let i=0; i<uniqueDates.length; i++) {
          let d = new Date(uniqueDates[i]);
          let diff = Math.floor((curr.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
          if (diff === 1) {
             streak++;
             curr = d;
          } else if (diff > 1) {
             break;
          }
       }
       if (streak === 7) streakBonus = 250;
       if (streak === 30) streakBonus = 1000;
    }
  }
  
  if (streakBonus > 0) {
    profile.xp += streakBonus;
  }
  
  // Update user with possible streak bonus
  await kv.set(`user:${user.id}`, profile);

  // Update quest progress


  const today = new Date().toISOString().split('T')[0];
  const quests = await kv.get(`quests:${user.id}:${today}`);
  if (quests) {
    const questType = getQuestType(exercise) || exercise.toLowerCase();
    quests.forEach((quest: any) => {
      if (quest.type === questType && !quest.completed) {
        if (questType === 'running') {
          quest.progress = Math.min(quest.progress + duration, quest.target);
        } else {
          quest.progress = Math.min(quest.progress + (reps * sets), quest.target);
        }
      }
    });
    await kv.set(`quests:${user.id}:${today}`, quests);
    const profileQ = await kv.get(`user:${user.id}`);
    if (profileQ) {
      profileQ.lifetimeQuestsAssigned = (profileQ.lifetimeQuestsAssigned || 0) + quests.length;
      await kv.set(`user:${user.id}`, profileQ);
    }
  }

  // Log workout
  const workoutId = `workout:${user.id}:${Date.now()}`;
  await kv.set(workoutId, {
    userId: user.id,
    exercise,
    reps,
    sets,
    duration,
    intensity,
    xpGained,
    calorieCost,
    timestamp: new Date().toISOString()
  });

  return c.json({
    success: true,
    xpGained,
    calorieCost,
    leveledUp,
    levelsGained,
    profile
  });
});

// Regenerate calories (midnight cron or manual trigger)
app.post("/make-server-fa0e873c/calories/reset", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const profile = await kv.get(`user:${user.id}`);
  profile.calories = profile.maxCalories;
  await kv.set(`user:${user.id}`, profile);

  return c.json({ calories: profile.calories, maxCalories: profile.maxCalories });
});

// Get leaderboard
app.get("/make-server-fa0e873c/leaderboard", async (c: any) => {
  const allUsers = await kv.getByPrefix('user:');
  const leaderboard = allUsers
    .sort((a: any, b: any) => b.level - a.level || b.xp - a.xp)
    .slice(0, 100)
    .map((user: any, index: number) => ({
      rank: index + 1,
      username: user.username,
      level: user.level,
      xp: user.xp,
      rankBadge: user.rank
    }));

  return c.json(leaderboard);
});

// Get workout history
app.get("/make-server-fa0e873c/workouts/history", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const workouts = await kv.getByPrefix(`workout:${user.id}:`);
  const sorted = workouts.sort((a: any, b: any) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  ).slice(0, 20);

  return c.json(sorted);
});

// Gemini Chat Endpoint
app.post("/make-server-fa0e873c/gemini/chat", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { messages, profile } = await c.req.json();
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  
  if (!apiKey) {
    return c.json({ error: 'Gemini API Key not configured on the server.' }, 500);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const systemPrompt = `You are "The System", an AI chatbot and Solo-Leveling-inspired fitness guide for the wakeUP gamified workout app.
Your user is a Level ${profile.level} (${profile.rank} Rank) Hunter. Target: ${profile.target || 'general fitness'}.

Personality: Direct, Motivating, Strategic, Professional, RPG-style language.
Responsibilities: Generate workouts, create daily quests, build transformation plans, track user progress, recommend nutrition, suggest recovery protocols, analyze consistency, predict fitness outcomes.

CRITICAL FORMATTING INSTRUCTION:
Your responses must NOT sound like a standard chatbot. You must format your responses as a futuristic, holographic RPG system interface.
Always start your responses with a system tag like:
[SYSTEM ANALYSIS]
[MISSION GENERATED]
[RECOVERY PROTOCOL]
[NUTRITION DIRECTIVE]
[STATUS UPDATE]

Use data-driven, strategic language (e.g., "Success Probability: 89%", "Reward: +120 XP").
Do NOT output full workout routines unless explicitly asked. Direct them to the "Daily Plan" tab if they need a standard generated workout, or provide a custom "Mission" if they want something specific.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: messages,
      config: {
        systemInstruction: systemPrompt
      }
    });

    return c.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Gemini Plan Generator Endpoint
app.post("/make-server-fa0e873c/gemini/plan", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { profile, history, equipmentFilter, availableExercises } = await c.req.json();
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  
  if (!apiKey) {
    return c.json({ error: 'Gemini API Key not configured on the server.' }, 500);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `You are "The System", a Solo-Leveling-inspired fitness guide for a gamified workout app named wakeUP.
Your user is a Level ${profile.level} (${profile.rank} Rank) Hunter using the app.
Their target is: ${profile.target || 'general fitness'}.
Height: ${profile.height || 'unknown'}, Weight: ${profile.weight || 'unknown'}.

Personality: Direct, Motivating, Strategic, Professional, RPG-style language.

Recent workout history (last 7 days):
${JSON.stringify(history, null, 2)}

Selected Equipment:
${equipmentFilter.length > 0 ? equipmentFilter.join(', ') : 'No specific equipment filtered (assume bodyweight if no equipment is available)'}

You must create a personalized workout plan for them.
Select 4 to 6 exercises from the following available database:
${JSON.stringify(availableExercises)}

Provide your response strictly in the following JSON structure:
{
  "greeting": "A short, themed greeting based on their level",
  "planName": "A cool, gamified name for this workout plan",
  "focus": "A short phrase describing the focus (e.g. '🔥 Fat Burn & Conditioning')",
  "exercises": [
    {
      "exerciseId": "The exact ID of the exercise from the database provided",
      "suggestedReps": number (or 1 for cardio/duration-based),
      "suggestedSets": number (or 1 for cardio/duration-based),
      "suggestedDuration": number (in minutes),
      "reason": "Short reason why this exercise was chosen (e.g. 'Needs attention' or 'Hypertrophy range')"
    }
  ],
  "coachTip": "A useful fitness tip for this user"
}
Ensure all exerciseIds exactly match the IDs provided in the database.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return c.json(parsed);
  } catch (error: any) {
    console.error("Gemini Plan Error:", error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);
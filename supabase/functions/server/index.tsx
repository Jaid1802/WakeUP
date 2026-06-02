/// <reference path="./deno.d.ts" />
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
// @ts-ignore
import { GoogleGenAI } from "npm:@google/genai";
import * as kv from "./kv_store.tsx";

const app = new Hono();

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
const RANK_THRESHOLDS = {
  F: 0, E: 10, D: 20, C: 35, B: 50, A: 70, S: 90, SS: 120
};

const XP_PER_LEVEL = [100, 150, 200, 300, 450, 650, 900, 1200, 1600, 2100]; // First 10 levels

function getXPRequiredForLevel(level: number): number {
  if (level < 10) return XP_PER_LEVEL[level] || 2100;
  return Math.floor(2100 + (level - 9) * 500);
}

function calculateRank(level: number): string {
  if (level >= 120) return 'SS';
  if (level >= 90) return 'S';
  if (level >= 70) return 'A';
  if (level >= 50) return 'B';
  if (level >= 35) return 'C';
  if (level >= 20) return 'D';
  if (level >= 10) return 'E';
  return 'F';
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

function calculateWorkoutXP(exercise: string, reps: number, sets: number, duration: number, intensity: number): number {
  const exerciseXP = BASE_XP_MAP[exercise.toLowerCase()] || 2;
  return Math.floor(exerciseXP * reps * sets * (duration / 60) * intensity);
}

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
      mana: 100,
      maxMana: 100,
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
      { id: 1, name: 'Morning Warrior', description: 'Complete 20 pushups', target: 20, progress: 0, type: 'pushups', reward: 50, completed: false },
      { id: 2, name: 'Leg Day', description: 'Complete 30 squats', target: 30, progress: 0, type: 'squats', reward: 50, completed: false },
      { id: 3, name: 'Cardio Challenge', description: 'Run for 15 minutes', target: 15, progress: 0, type: 'running', reward: 75, completed: false }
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
        mana: 100,
        maxMana: 100,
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

// Onboard user profile (demographics)
app.post("/make-server-fa0e873c/profile/onboard", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { height, weight, target } = await c.req.json();
  const profile = await kv.get(`user:${user.id}`);
  
  if (!profile) return c.json({ error: 'Profile not found' }, 404);

  profile.height = height;
  profile.weight = weight;
  profile.target = target;
  profile.onboarded = true;

  await kv.set(`user:${user.id}`, profile);
  return c.json(profile);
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

  profile.maxMana += manaBoost * 10;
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
      { id: 1, name: 'Morning Warrior', description: 'Complete 20 pushups', target: 20, progress: 0, type: 'pushups', reward: 50, completed: false },
      { id: 2, name: 'Leg Day', description: 'Complete 30 squats', target: 30, progress: 0, type: 'squats', reward: 50, completed: false },
      { id: 3, name: 'Cardio Challenge', description: 'Run for 15 minutes', target: 15, progress: 0, type: 'running', reward: 75, completed: false }
    ];
    await kv.set(`quests:${user.id}:${today}`, quests);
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
  if (quest.progress < quest.target) return c.json({ error: 'Quest not completed' }, 400);
  if (quest.completed) return c.json({ error: 'Quest already claimed' }, 400);

  quest.completed = true;
  await kv.set(`quests:${user.id}:${today}`, quests);

  // Award XP
  const profile = await kv.get(`user:${user.id}`);
  profile.xp += quest.reward;

  // Check for level up
  let leveledUp = false;
  while (profile.xp >= getXPRequiredForLevel(profile.level)) {
    profile.xp -= getXPRequiredForLevel(profile.level);
    profile.level += 1;
    profile.statPoints += 3;
    leveledUp = true;
  }

  await kv.set(`user:${user.id}`, profile);

  return c.json({ success: true, leveledUp, profile });
});

// Log workout
app.post("/make-server-fa0e873c/workouts", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { exercise, reps, sets, duration, intensity } = await c.req.json();

  // Calculate XP and mana cost
  const xpGained = calculateWorkoutXP(exercise, reps, sets, duration, intensity);
  const manaCost = Math.floor(xpGained * 0.5);

  const profile = await kv.get(`user:${user.id}`);
  if (profile.mana < manaCost) {
    return c.json({ error: 'Not enough mana', required: manaCost, current: profile.mana }, 400);
  }

  profile.mana -= manaCost;
  profile.xp += xpGained;

  // Check for level up
  let leveledUp = false;
  const levelsGained = [];
  while (profile.xp >= getXPRequiredForLevel(profile.level)) {
    profile.xp -= getXPRequiredForLevel(profile.level);
    profile.level += 1;
    profile.statPoints += 3;
    leveledUp = true;
    levelsGained.push(profile.level);
  }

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
    manaCost,
    timestamp: new Date().toISOString()
  });

  return c.json({
    success: true,
    xpGained,
    manaCost,
    leveledUp,
    levelsGained,
    profile
  });
});

// Regenerate mana
app.post("/make-server-fa0e873c/mana/regen", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const profile = await kv.get(`user:${user.id}`);
  profile.mana = Math.min(profile.mana + 20, profile.maxMana);
  await kv.set(`user:${user.id}`, profile);

  return c.json({ mana: profile.mana, maxMana: profile.maxMana });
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
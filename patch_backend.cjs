const fs = require('fs');
const path = require('path');

const backendFile = path.join(__dirname, 'supabase/functions/make-server-fa0e873c/index.ts');
let content = fs.readFileSync(backendFile, 'utf8');

// 1. Replace getXPRequiredForLevel
const newXpFunc = `function getXPRequiredForLevel(level: number): number {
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
content = content.replace(/function getXPRequiredForLevel\([\s\S]*?return required;\n}/, newXpFunc);
content = content.replace(/const XP_PER_LEVEL = \[.*?\];.*?\n/g, ''); // Remove the old array

// 2. Replace calculateRank
const newRankFunc = `function calculateStreak(history: any[]): number {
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
  prs: number = 0
): string {
  if (typeof level !== 'number' || isNaN(level)) return 'E';

  const workoutCount = history?.length || 0;
  const streak = calculateStreak(history);
  const questCompletionRate = questsAssigned > 0 ? questsCompleted / questsAssigned : 0;

  if (level >= 100 && workoutCount >= 1000 && streak >= 60 && prs >= 20) return 'National Level';
  if (level >= 96 && workoutCount >= 500 && streak >= 30 && questCompletionRate >= 0.8) return 'S';
  if (level >= 81 && workoutCount >= 300 && prs >= 5) return 'A';
  if (level >= 61 && workoutCount >= 150 && streak >= 14) return 'B';
  if (level >= 41 && workoutCount >= 75 && questCompletionRate >= 0.6) return 'C';
  if (level >= 21 && workoutCount >= 25) return 'D';
  
  return 'E';
}`;
content = content.replace(/function calculateRank\([\s\S]*?return 'F';\n}/, newRankFunc);
content = content.replace(/const RANK_THRESHOLDS = \{[\s\S]*?\};\n/g, ''); 

// 3. Update Assessment logic
// Find app.post("/make-server-fa0e873c/assessment"
content = content.replace(
  /const profile = \{\s*\.\.\.payload,\s*id: user\.id,\s*level: Math\.floor\(score \/ 10\) \+ 1,\s*xp: 0,\s*calories: Math\.max\(1200, Math\.floor\(score \* 20\)\),\s*maxCalories: Math\.max\(1200, Math\.floor\(score \* 20\)\),\s*strength: 10,\s*statPoints: 0,\s*onboarded: true,\s*createdAt: new Date\(\)\.toISOString\(\),\s*\};/m,
  `const startingLevel = Math.max(1, Math.min(10, Math.floor(score / 10)));
  const profile = {
    ...payload,
    id: user.id,
    level: startingLevel,
    xp: getXPRequiredForLevel(startingLevel) - 100, // Slightly below next level
    calories: Math.max(1200, Math.floor(score * 20)),
    maxCalories: Math.max(1200, Math.floor(score * 20)),
    strength: 10,
    statPoints: 0,
    onboarded: true,
    rank: 'E',
    lifetimeQuestsAssigned: 0,
    lifetimeQuestsCompleted: 0,
    personalRecordsCount: 0,
    createdAt: new Date().toISOString(),
  };`
);
// Remove existing rank assignments in assessment
content = content.replace(/profile\.rank = payload\.rank;\n/g, '');
content = content.replace(/profile\.rank = calculateRank\(profile\.level\);\n/g, '');

// 4. Update Quest Claim to add to lifetimeQuestsCompleted
content = content.replace(
  /profile\.xp \+= quest\.reward;/,
  `profile.xp += quest.reward;
  profile.lifetimeQuestsCompleted = (profile.lifetimeQuestsCompleted || 0) + 1;`
);

// 5. Update Quest Generate to add to lifetimeQuestsAssigned
content = content.replace(
  /await kv\.set\(\`quests:\$\{user\.id\}:\$\{today\}\`, quests\);/g,
  `await kv.set(\`quests:\$\{user.id\}:\$\{today\}\`, quests);
    const profileQ = await kv.get(\`user:\$\{user.id\}\`);
    if (profileQ) {
      profileQ.lifetimeQuestsAssigned = (profileQ.lifetimeQuestsAssigned || 0) + quests.length;
      await kv.set(\`user:\$\{user.id\}\`, profileQ);
    }`
);

// 6. Update Workout to calculate PRs and update Rank
content = content.replace(
  /profile\.xp \+= xpGained;/,
  `profile.xp += xpGained;
  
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
  }`
);

// 7. Whenever saving profile after level up, recalculate rank!
// There are two places: quests and workouts
content = content.replace(
  /await kv\.set\(\`user:\$\{user\.id\}\`, profile\);\s*return c\.json\(\{ success: true, leveledUp, profile \}\);/g,
  `const h = await getWorkoutHistory(user.id);
  profile.rank = calculateRank(profile.level, h, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount);
  await kv.set(\`user:\$\{user.id\}\`, profile);
  return c.json({ success: true, leveledUp, profile });`
);

content = content.replace(
  /await kv\.set\(\`user:\$\{user\.id\}\`, profile\);\s*return c\.json\(\{ success: true, leveledUp, levelsGained, profile \}\);/g,
  `const hW = await getWorkoutHistory(user.id);
  profile.rank = calculateRank(profile.level, hW, profile.lifetimeQuestsAssigned, profile.lifetimeQuestsCompleted, profile.personalRecordsCount);
  await kv.set(\`user:\$\{user.id\}\`, profile);
  return c.json({ success: true, leveledUp, levelsGained, profile });`
);

// Provide getWorkoutHistory helper
content = content.replace(
  /const app = new Hono\(\);/,
  `const app = new Hono();
async function getWorkoutHistory(userId: string) {
  const keys = await kv.list(\`workout:\$\{userId\}:\`);
  const workouts = [];
  for (const key of keys) {
    workouts.push(await kv.get(key));
  }
  return workouts;
}`
);


fs.writeFileSync(backendFile, content);
console.log('Backend patched successfully');

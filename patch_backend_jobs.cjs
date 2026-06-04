const fs = require('fs');
const path = require('path');

const backendFile = path.join(__dirname, 'supabase/functions/make-server-fa0e873c/index.ts');
let backendContent = fs.readFileSync(backendFile, 'utf8');

// Add Achievement helper
const achievementHelper = `
const ACHIEVEMENTS: Record<string, { xp: number }> = {
  'Class Awakened': { xp: 1000 },
  'Path Chosen': { xp: 2000 },
  'Elite Evolution': { xp: 5000 },
  'Master of One Path': { xp: 3000 },
  'Legend of the Class': { xp: 10000 },
  'S-Rank Ascension': { xp: 25000 },
  'Monarch Candidate': { xp: 50000 },
  'True Monarch': { xp: 100000 }
};

function grantAchievement(profile: any, achievementId: string): boolean {
  if (!profile.achievements) profile.achievements = [];
  if (profile.achievements.includes(achievementId)) return false; // Already unlocked

  profile.achievements.push(achievementId);
  const xpReward = ACHIEVEMENTS[achievementId]?.xp || 0;
  profile.xp += xpReward;
  return true;
}
`;

if (!backendContent.includes('grantAchievement')) {
  backendContent = backendContent.replace(
    /const XP_PER_LEVEL[\s\S]*?function getXPRequiredForLevel/,
    `${achievementHelper}\n\nfunction getXPRequiredForLevel`
  );
}

// Ensure the level-up logic checks for 'Monarch Candidate' and others if needed.
// This might be easier to just grant inside the while loop.
if (!backendContent.includes('grantAchievement(profile, \'Monarch Candidate\')')) {
  backendContent = backendContent.replace(
    /profile\.level \+= 1;\n\s*profile\.statPoints \+= 3;/g,
    `profile.level += 1;
    profile.statPoints += 3;
    if (profile.level === 100) grantAchievement(profile, 'Monarch Candidate');`
  );
}

// Update the workout logic to increment jobWorkoutCount and check Master / Legend achievements
const workoutJobLogic = `
  if (profile.jobClass) {
    profile.jobWorkoutCount = (profile.jobWorkoutCount || 0) + 1;
    if (profile.jobWorkoutCount === 100) grantAchievement(profile, 'Master of One Path');
    if (profile.jobWorkoutCount === 500) grantAchievement(profile, 'Legend of the Class');
  }
`;

if (!backendContent.includes('jobWorkoutCount = (profile.jobWorkoutCount || 0) + 1')) {
  backendContent = backendContent.replace(
    /profile\.personalRecordsCount = \(profile\.personalRecordsCount \|\| 0\) \+ 1;\n\s*\}/g,
    `profile.personalRecordsCount = (profile.personalRecordsCount || 0) + 1;\n  }\n${workoutJobLogic}`
  );
}

// Add /profile/job endpoint
const jobEndpoint = `
// Job Selection / Evolution Endpoint
app.post("/make-server-fa0e873c/profile/job", async (c: any) => {
  const user = await getAuthenticatedUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const { action, jobClass } = await c.req.json();
  const profile = await kv.get(\`user:\$\{user.id\}\`);
  if (!profile) return c.json({ error: 'Profile not found' }, 404);

  let successMsg = '';

  if (action === 'first_job') {
    if (profile.level < 25 || profile.rank === 'E' || profile.rank === 'D') return c.json({ error: 'Requirements not met' }, 400);
    profile.jobClass = jobClass;
    profile.jobWorkoutCount = 0;
    grantAchievement(profile, 'Class Awakened');
    grantAchievement(profile, 'Path Chosen');
    successMsg = \`First Job \$\{jobClass\} Awakened!\`;
  } else if (action === 'elite_job') {
    if (profile.level < 60 || !profile.jobClass) return c.json({ error: 'Requirements not met' }, 400);
    grantAchievement(profile, 'Elite Evolution');
    successMsg = \`Elite Class Awakened!\`;
  } else if (action === 'final_job') {
    if (profile.level < 100 || !profile.jobClass) return c.json({ error: 'Requirements not met' }, 400);
    grantAchievement(profile, 'S-Rank Ascension');
    grantAchievement(profile, 'True Monarch');
    successMsg = \`Final Evolution Awakened!\`;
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
  
  await kv.set(\`user:\$\{user.id\}\`, profile);
  return c.json({ success: true, message: successMsg, leveledUp, levelsGained, profile });
});
`;

if (!backendContent.includes('/profile/job')) {
  backendContent = backendContent.replace(
    /\/\/ Update user stats \(after level up\)/,
    `${jobEndpoint}\n\n// Update user stats (after level up)`
  );
}

fs.writeFileSync(backendFile, backendContent);
console.log('Backend patched with Job logic successfully');

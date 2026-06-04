const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'supabase/functions/make-server-fa0e873c/index.ts');
let indexContent = fs.readFileSync(indexPath, 'utf8');

// 1. Update the default quests generated in /quests and /profile/onboard
const oldQuests1 = `    // Generate new daily quests
    quests = [
      { id: 1, name: 'Morning Warrior', description: 'Complete 20 pushups', target: 20, progress: 0, type: 'pushups', reward: 25, completed: false },
      { id: 2, name: 'Leg Day', description: 'Complete 30 squats', target: 30, progress: 0, type: 'squats', reward: 25, completed: false },
      { id: 3, name: 'Cardio Challenge', description: 'Run for 15 minutes', target: 15, progress: 0, type: 'running', reward: 25, completed: false }
    ];`;

const newQuests1 = `    // Generate new daily quests
    quests = [
      { id: 1, name: 'Complete 1 Strength Workout', description: 'Any strength training exercise', target: 1, progress: 0, type: 'strength', reward: 300, completed: false },
      { id: 2, name: 'Complete 3 Sets of Push-Ups', description: 'Bodyweight training', target: 1, progress: 0, type: 'pushups', reward: 350, completed: false },
      { id: 3, name: 'Run 2 km', description: 'Cardio training', target: 1, progress: 0, type: 'running', reward: 250, completed: false }
    ];`;

indexContent = indexContent.replace(oldQuests1, newQuests1);

const oldQuests2 = `  let quests = [
    { id: 1, name: 'Daily Conditioning', description: 'Complete 30 pushups', target: 30, progress: 0, type: 'pushups', reward: 25, completed: false },
    { id: 2, name: 'Lower Body Foundation', description: 'Complete 40 squats', target: 40, progress: 0, type: 'squats', reward: 25, completed: false },
    { id: 3, name: 'Endurance Test', description: 'Run for 20 minutes', target: 20, progress: 0, type: 'running', reward: 25, completed: false }
  ];

  if (payload.objective === 'Lose Fat') {
    quests[0] = { id: 1, name: 'Fat Burn', description: 'Run for 30 minutes', target: 30, progress: 0, type: 'running', reward: 25, completed: false };
  } else if (payload.objective === 'Gain Muscle' || payload.objective === 'Increase Strength') {
    quests[1] = { id: 2, name: 'Strength Training', description: 'Complete 50 pushups', target: 50, progress: 0, type: 'pushups', reward: 25, completed: false };
  }`;

const newQuests2 = `  let quests = [
    { id: 1, name: 'Complete 1 Strength Workout', description: 'Any strength training exercise', target: 1, progress: 0, type: 'strength', reward: 300, completed: false },
    { id: 2, name: 'Complete 3 Sets of Push-Ups', description: 'Bodyweight training', target: 1, progress: 0, type: 'pushups', reward: 350, completed: false },
    { id: 3, name: 'Run 2 km', description: 'Cardio training', target: 1, progress: 0, type: 'running', reward: 250, completed: false }
  ];

  if (payload.objective === 'Lose Fat') {
    quests[0] = { id: 1, name: 'Burn 300 Calories', description: 'High intensity cardio', target: 1, progress: 0, type: 'cardio', reward: 300, completed: false };
  } else if (payload.objective === 'Gain Muscle' || payload.objective === 'Increase Strength') {
    quests[1] = { id: 2, name: 'Lift Heavy Weights', description: 'Complete a barbell workout', target: 1, progress: 0, type: 'strength', reward: 350, completed: false };
  }`;

indexContent = indexContent.replace(oldQuests2, newQuests2);

// 2. Update claim endpoint
const oldClaim = `  if (quest.progress < quest.target) return c.json({ error: 'Quest not completed' }, 400);
  if (quest.completed) return c.json({ error: 'Quest already claimed' }, 400);

  quest.completed = true;
  await kv.set(\`quests:\${user.id}:\${today}\`, quests);
    const profileQ = await kv.get(\`user:\${user.id}\`);
    if (profileQ) {
      profileQ.lifetimeQuestsAssigned = (profileQ.lifetimeQuestsAssigned || 0) + quests.length;
      await kv.set(\`user:\${user.id}\`, profileQ);
    }

  // Award XP
  const profile = await kv.get(\`user:\${user.id}\`);
  profile.xp += quest.reward;
  profile.lifetimeQuestsCompleted = (profile.lifetimeQuestsCompleted || 0) + 1;`;

const newClaim = `  if (quest.completed) return c.json({ error: 'Quest already claimed' }, 400);

  quest.completed = true;
  quest.progress = quest.target; // Force completion

  // Award XP
  const profile = await kv.get(\`user:\${user.id}\`);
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

  await kv.set(\`quests:\${user.id}:\${today}\`, quests);
`;

indexContent = indexContent.replace(oldClaim, newClaim);

// 3. Update workouts endpoint to autocomplete
const oldWorkoutEnd = `  if (historyRaw) {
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
       if (streak === 100) streakBonus = 5000;
       if (streak === 365) streakBonus = 50000;
    }
  }
  profile.xp += streakBonus;

  await kv.set(\`user:\${user.id}\`, profile);
  return c.json({ success: true, leveledUp, isPR, profile, levelsGained });
});`;

const newWorkoutEnd = `  if (historyRaw) {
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
       if (streak === 100) streakBonus = 5000;
       if (streak === 365) streakBonus = 50000;
    }
  }
  profile.xp += streakBonus;

  // Quest Auto-Complete Anti-Cheat
  const todayForQuests = new Date().toISOString().split('T')[0];
  let questsToUpdate = await kv.get(\`quests:\${user.id}:\${todayForQuests}\`);
  if (questsToUpdate) {
    let changed = false;
    const exerciseDef = EXERCISE_DB.find((e: any) => e.id === exercise);
    
    questsToUpdate.forEach((q: any) => {
      if (!q.completed) {
        let match = false;
        if (q.type === 'strength' && (exerciseDef?.category?.includes('strength') || exerciseDef?.category === 'dumbbells' || exerciseDef?.category === 'barbells' || exerciseDef?.category === 'gym_workouts' || exerciseDef?.category === 'gym_machines')) match = true;
        if (q.type === 'pushups' && exercise.toLowerCase().includes('pushup')) match = true;
        if ((q.type === 'running' || q.type === 'cardio') && (exercise.toLowerCase().includes('run') || exerciseDef?.category === 'cardio')) match = true;
        
        if (match) {
           q.completed = true;
           q.progress = q.target;
           changed = true;
           profile.xp += q.reward;
           profile.lifetimeQuestsCompleted = (profile.lifetimeQuestsCompleted || 0) + 1;
        }
      }
    });
    
    if (changed) {
      if (questsToUpdate.every((q: any) => q.completed)) {
        if (!questsToUpdate[0].bonusAwarded) {
          questsToUpdate[0].bonusAwarded = true;
          profile.xp += 1000;
          grantAchievement(profile, 'Daily Quests Cleared');
        }
      }
      await kv.set(\`quests:\${user.id}:\${todayForQuests}\`, questsToUpdate);
    }
  }

  await kv.set(\`user:\${user.id}\`, profile);
  return c.json({ success: true, leveledUp, isPR, profile, levelsGained });
});`;

indexContent = indexContent.replace(oldWorkoutEnd, newWorkoutEnd);

fs.writeFileSync(indexPath, indexContent);
console.log('Backend Quests Patched successfully.');

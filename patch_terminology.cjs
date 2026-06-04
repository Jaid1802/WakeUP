const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  for (const [search, replace] of replacements) {
    // using split join for global replacement without regex issues
    content = content.split(search).join(replace);
  }
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${path.basename(filePath)}`);
  }
}

// 1. Dashboard.tsx
replaceInFile(path.join(__dirname, 'src/app/components/Dashboard.tsx'), [
  ['<span className="whitespace-nowrap inline">wakeUP</span>', '<span className="whitespace-nowrap inline">Home</span>'],
  ['<span className="whitespace-nowrap inline">Workout</span>', '<span className="whitespace-nowrap inline">Dungeon</span>'],
  ['<span className="whitespace-nowrap inline">Gates</span>', '<span className="whitespace-nowrap inline">System</span>'],
  ['<span className="whitespace-nowrap inline">Quests</span>', '<span className="whitespace-nowrap inline">Quest Board</span>'],
  ['<span className="whitespace-nowrap inline">Profile</span>', '<span className="whitespace-nowrap inline">Hunter</span>'],
]);

// 2. WorkoutLogger.tsx
replaceInFile(path.join(__dirname, 'src/app/components/WorkoutLogger.tsx'), [
  ['<CardTitle className="text-xl text-primary font-bold tracking-widest uppercase flex items-center gap-2">', '<CardTitle className="text-xl text-primary font-bold tracking-widest uppercase flex items-center gap-2">\n                ⚔️ Dungeon Training\n              {/*'],
  ['<Dumbbell className="w-5 h-5" />\n                Log Workout\n              </CardTitle>', '<Dumbbell className="w-5 h-5" />\n                Log Dungeon Run\n              */}</CardTitle>'],
  // Replace the title specifically by finding the old one if the above didn't work smoothly:
  ['Log Workout', 'Log Dungeon Run'],
  ['Workout History', 'Dungeon Records'],
  ['Workout completed!', 'Dungeon Cleared Successfully'],
  ['Workout saved successfully.', 'Dungeon Run saved successfully.'],
  ['Select Exercise', 'Select Challenge'],
  ['ExerciseCategory', 'DungeonType'], // Just in case, but maybe not needed, it's a type name. Let's stick to UI text.
  ['Select an exercise', 'Select a challenge'],
  ['Log another workout', 'Enter another dungeon'],
  ['Workout Summary', 'Dungeon Summary'],
  ['Workout Details', 'Dungeon Details'],
]);

// Let's refine WorkoutLogger.tsx replacements using Regex to be safer and catch all variants.
let workoutLogger = fs.readFileSync(path.join(__dirname, 'src/app/components/WorkoutLogger.tsx'), 'utf8');

// Title replacement
workoutLogger = workoutLogger.replace(
  /<CardTitle className="text-xl text-primary font-bold tracking-widest uppercase flex items-center gap-2">\s*<Dumbbell className="w-5 h-5" \/>\s*Log Workout\s*<\/CardTitle>/,
  '<CardTitle className="text-xl text-primary font-bold tracking-widest uppercase flex items-center gap-2">\n                ⚔️ Dungeon Training\n              </CardTitle>'
);

// Toast replacement
workoutLogger = workoutLogger.replace(
  /toast\.success\('Workout completed!', \{[\s\S]*?description: 'Workout saved successfully\.',/,
  `toast.success('[SYSTEM]\\nDungeon Cleared Successfully', {\n        description: 'Rewards:\\n+450 XP\\n+120 Mana Used\\n\\n━━━━━━━━━━━━━━━',`
);

// Button text
workoutLogger = workoutLogger.replace(/>\s*Log Workout\s*<\/Button>/g, '>Log Dungeon Run</Button>');
workoutLogger = workoutLogger.replace(/>\s*Select Exercise\s*<\/span>/g, '>Select Challenge</span>');

fs.writeFileSync(path.join(__dirname, 'src/app/components/WorkoutLogger.tsx'), workoutLogger);

// 3. Profile.tsx
let profileContent = fs.readFileSync(path.join(__dirname, 'src/app/components/Profile.tsx'), 'utf8');
profileContent = profileContent.replace(
  /<h2 className="text-2xl font-bold text-primary tracking-widest uppercase drop-shadow-\[0_0_8px_rgba\(255,0,0,0\.5\)\] flex items-center gap-3">\s*<User className="w-6 h-6" \/>\s*Profile\s*<\/h2>/,
  '<h2 className="text-2xl font-bold text-primary tracking-widest uppercase drop-shadow-[0_0_8px_rgba(255,0,0,0.5)] flex items-center gap-3">\n            👤 Hunter Profile\n          </h2>'
);
profileContent = profileContent.replace(/Workout History/g, 'Dungeon Records');
profileContent = profileContent.replace(/Personal Best/g, 'Hunter Record');
profileContent = profileContent.replace(/Workouts/g, 'Dungeon Runs');
fs.writeFileSync(path.join(__dirname, 'src/app/components/Profile.tsx'), profileContent);

// 4. OverviewDashboard.tsx
let overviewContent = fs.readFileSync(path.join(__dirname, 'src/app/components/OverviewDashboard.tsx'), 'utf8');
overviewContent = overviewContent.replace(/Workouts Completed/g, 'Dungeons Cleared');
overviewContent = overviewContent.replace(/Recent Workouts/g, 'Recent Dungeon Runs');
fs.writeFileSync(path.join(__dirname, 'src/app/components/OverviewDashboard.tsx'), overviewContent);

console.log('Terminology patch applied.');

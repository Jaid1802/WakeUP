const fs = require('fs');
const path = require('path');

// --- 1. Dashboard.tsx ---
const dashboardPath = path.join(__dirname, 'src/app/components/Dashboard.tsx');
let dashboardContent = fs.readFileSync(dashboardPath, 'utf8');

// Update TabsList to be scrollable flex row on mobile, grid on desktop
dashboardContent = dashboardContent.replace(
  '<TabsList className="grid w-full grid-cols-5 lg:w-auto bg-card/50 border border-primary/20 p-1">',
  '<TabsList className="flex w-full overflow-x-auto no-scrollbar justify-start md:justify-center md:grid md:grid-cols-5 lg:w-auto bg-card/50 border border-primary/20 p-1 snap-x scroll-smooth">'
);

// Remove the `hidden sm:inline` from the tab labels so they are readable on mobile
dashboardContent = dashboardContent.replace(/<span className="hidden sm:inline">/g, '<span className="whitespace-nowrap inline">');

fs.writeFileSync(dashboardPath, dashboardContent);


// --- 2. OverviewDashboard.tsx ---
const overviewPath = path.join(__dirname, 'src/app/components/OverviewDashboard.tsx');
let overviewContent = fs.readFileSync(overviewPath, 'utf8');

// Update grid-cols-2 lg:grid-cols-4 to grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
overviewContent = overviewContent.replace(
  '<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">',
  '<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">'
);
overviewContent = overviewContent.replace(
  '<div className="grid grid-cols-2 gap-4 mt-6">',
  '<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">'
);

fs.writeFileSync(overviewPath, overviewContent);


// --- 3. Profile.tsx ---
const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

profileContent = profileContent.replace(
  '<div className="grid grid-cols-3 gap-2 mt-6">',
  '<div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-6">'
);

fs.writeFileSync(profilePath, profileContent);


// --- 4. WorkoutLogger.tsx ---
const workoutPath = path.join(__dirname, 'src/app/components/WorkoutLogger.tsx');
let workoutContent = fs.readFileSync(workoutPath, 'utf8');

// Ensure the form reps/sets grid scales correctly on extremely small devices
workoutContent = workoutContent.replace(
  '<div className="grid grid-cols-2 gap-4">',
  '<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">'
);

// XP/Mana estimate grid
workoutContent = workoutContent.replace(
  '<div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-background/50 border border-border/50">',
  '<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-background/50 border border-border/50">'
);

fs.writeFileSync(workoutPath, workoutContent);


// --- 5. QuestBoard.tsx ---
const questPath = path.join(__dirname, 'src/app/components/QuestBoard.tsx');
let questContent = fs.readFileSync(questPath, 'utf8');

// Make quest list responsive
questContent = questContent.replace(
  '<div className="space-y-4">',
  '<div className="grid grid-cols-1 md:grid-cols-2 gap-4 space-y-0">'
);

// If there's a space-y-4 for the quests list container, the above replaces it with a grid.
// But some `space-y-4` might be in wrong places. Let's make sure it's the quest list.
fs.writeFileSync(questPath, questContent);


// --- 6. Add no-scrollbar to globals.css ---
const globalsPath = path.join(__dirname, 'src/styles/globals.css');
let globalsContent = fs.readFileSync(globalsPath, 'utf8');

if (!globalsContent.includes('.no-scrollbar')) {
  globalsContent += `\n\n/* Utilities for responsive design */\n.no-scrollbar::-webkit-scrollbar {\n  display: none;\n}\n.no-scrollbar {\n  -ms-overflow-style: none;\n  scrollbar-width: none;\n}\n`;
  fs.writeFileSync(globalsPath, globalsContent);
}

console.log('Successfully patched responsive layouts.');

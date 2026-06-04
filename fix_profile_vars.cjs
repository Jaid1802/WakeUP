const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

const injection = `
  const nextRankReqs = getNextRankRequirements(currentRank);
  const workoutCount = history.length;
  const currentStreak = streak;
  const prsCount = safeProfile.personalRecordsCount || 0;
  const questRate = (safeProfile.lifetimeQuestsAssigned || 0) > 0 ? (safeProfile.lifetimeQuestsCompleted || 0) / (safeProfile.lifetimeQuestsAssigned || 1) : 0;
`;

if (!profileContent.includes('const nextRankReqs')) {
  profileContent = profileContent.replace(
    /const streak = calculateStreak\(history\);/,
    `const streak = calculateStreak(history);\n${injection}`
  );
}

fs.writeFileSync(profilePath, profileContent);
console.log('Fixed missing declarations in Profile.tsx');

const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let content = fs.readFileSync(profilePath, 'utf8');

// 1. Add getNextRankRequirements to imports
content = content.replace(
  /import \{ getXPRequiredForLevel, calculateStreak \} from '\.\.\/data\/schema';/,
  `import { getXPRequiredForLevel, calculateStreak, getNextRankRequirements } from '../data/schema';`
);

// 2. Update RANK_COLORS
content = content.replace(
  /const RANK_COLORS: Record<string, string> = \{[\s\S]*?\};\n/,
  `const RANK_COLORS: Record<string, string> = {
  E: 'bg-gray-500',
  D: 'bg-green-500',
  C: 'bg-cyan-500',
  B: 'bg-blue-500',
  A: 'bg-purple-500',
  S: 'bg-fuchsia-500',
  'National Level': 'bg-red-600'
};\n`
);

// 3. Compute Next Rank Requirements in the component
// Find `const xpProgress = Math.min(100, Math.round((safeProfile.xp / xpRequired) * 100));`
const nextRankLogic = `
  const nextRankReqs = getNextRankRequirements(currentRank);
  const workoutCount = history.length;
  const currentStreak = calculateStreak(history);
  const questRate = (safeProfile.lifetimeQuestsAssigned || 0) > 0 ? (safeProfile.lifetimeQuestsCompleted || 0) / (safeProfile.lifetimeQuestsAssigned || 1) : 0;
  const prsCount = safeProfile.personalRecordsCount || 0;
`;

content = content.replace(
  /(const xpProgress = Math\.min\(100, Math\.round\(\(safeProfile\.xp \/ xpRequired\) \* 100\)\);\s*)/,
  `$1${nextRankLogic}`
);

// 4. Update the render of the Rank badge for "National Level" text
// Since `currentRank` might have a space, `{currentRank}-Class` looks weird for "National Level-Class". Let's fix that.
content = content.replace(
  /\{currentRank\}-Class/,
  `{currentRank === 'National Level' ? 'National Level Hunter' : \`\${currentRank}-Class\`}`
);

// 5. Inject the Rank Progression UI below XP Progress
const rankProgressionUI = `
          {/* Rank Progress */}
          {nextRankReqs && (
            <div className="space-y-3 p-4 rounded-lg bg-card/40 border border-primary/20">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2 tracking-widest uppercase">
                <Swords className="w-4 h-4" /> Next Rank Requirements
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {/* Level Req */}
                <div className={\`flex justify-between items-center p-2 rounded \${safeProfile.level >= nextRankReqs.level ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                  <span>Level</span>
                  <span>{safeProfile.level} / {nextRankReqs.level}</span>
                </div>
                {/* Workouts Req */}
                <div className={\`flex justify-between items-center p-2 rounded \${workoutCount >= nextRankReqs.workouts ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                  <span>Dungeons Cleared</span>
                  <span>{workoutCount} / {nextRankReqs.workouts}</span>
                </div>
                {/* Streak Req */}
                {nextRankReqs.streak && (
                  <div className={\`flex justify-between items-center p-2 rounded \${currentStreak >= nextRankReqs.streak ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                    <span>Current Streak</span>
                    <span>{currentStreak} / {nextRankReqs.streak} days</span>
                  </div>
                )}
                {/* Quest Rate Req */}
                {nextRankReqs.questRate && (
                  <div className={\`flex justify-between items-center p-2 rounded \${questRate >= nextRankReqs.questRate ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                    <span>Quest Completion</span>
                    <span>{Math.round(questRate * 100)}% / {nextRankReqs.questRate * 100}%</span>
                  </div>
                )}
                {/* PRs Req */}
                {nextRankReqs.prs && (
                  <div className={\`flex justify-between items-center p-2 rounded \${prsCount >= nextRankReqs.prs ? 'bg-green-500/10 text-green-400' : 'bg-background/50'}\`}>
                    <span>Hunter Records</span>
                    <span>{prsCount} / {nextRankReqs.prs}</span>
                  </div>
                )}
              </div>
            </div>
          )}
`;

content = content.replace(
  /(<Progress value=\{xpProgress\} className="h-3" \/>\s*<\/div>)/,
  `$1\n${rankProgressionUI}`
);

fs.writeFileSync(profilePath, content);
console.log('Profile patched successfully');

const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

const jobStateCalc = `
  const jobInfo = safeProfile.jobClass ? getJobEvolution(safeProfile.jobClass, safeProfile.level) : null;
  const canFirstJob = !safeProfile.jobClass && safeProfile.level >= 25 && currentRank !== 'E' && currentRank !== 'D' && workoutCount >= 150;
  const canEliteJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass]?.base && safeProfile.level >= 60 && ['B', 'A', 'S', 'National Level'].includes(currentRank) && workoutCount >= 600;
  const canFinalJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass]?.elite && safeProfile.level >= 100 && ['S', 'National Level'].includes(currentRank) && workoutCount >= 2500;
  const hasJobTrial = canFirstJob || canEliteJob || canFinalJob;
`;

if (!profileContent.includes('const jobInfo =')) {
  profileContent = profileContent.replace(
    /const prsCount = safeProfile\.personalRecordsCount \|\| 0;/,
    `const prsCount = safeProfile.personalRecordsCount || 0;\n${jobStateCalc}`
  );
}

fs.writeFileSync(profilePath, profileContent);
console.log('Fixed Job Info variables in Profile.tsx');

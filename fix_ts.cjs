const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

profileContent = profileContent.replace(
  /JOB_EVOLUTION_TREE\[safeProfile\.jobClass\]\?\.base/g,
  `JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.base`
);

profileContent = profileContent.replace(
  /JOB_EVOLUTION_TREE\[safeProfile\.jobClass\]\?\.elite/g,
  `JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.elite`
);

fs.writeFileSync(profilePath, profileContent);
console.log('Fixed TS errors');

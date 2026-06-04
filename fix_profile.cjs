const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

if (!profileContent.includes('const [jobDialogOpen, setJobDialogOpen] = useState(false);')) {
  profileContent = profileContent.replace(
    /const \[calorieBoost, setManaBoost\] = useState\(0\);/,
    `const [calorieBoost, setManaBoost] = useState(0);
  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState('');`
  );
}

fs.writeFileSync(profilePath, profileContent);
console.log('Fixed Profile.tsx states');

const fs = require('fs');
const path = require('path');

const files = [
  'AICoach.tsx', 'Dashboard.tsx', 'DebugPanel.tsx', 'Leaderboard.tsx',
  'QuestBoard.tsx', 'Profile.tsx', 'OverviewDashboard.tsx', 'OnboardingModal.tsx',
  'WorkoutLogger.tsx'
].map(f => path.join('src', 'app', 'components', f))
.concat([path.join('src', 'app', 'contexts', 'AuthContext.tsx')]);

files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/from '\/utils\/supabase\/info'/g, "from '../../../utils/supabase/info'");
    fs.writeFileSync(f, content);
  }
});

console.log('Imports fixed.');

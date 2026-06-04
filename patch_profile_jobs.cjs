const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/app/components/Profile.tsx');
let profileContent = fs.readFileSync(profilePath, 'utf8');

// 1. Add imports
profileContent = profileContent.replace(
  /import \{ getXPRequiredForLevel, calculateStreak, getNextRankRequirements \} from '\.\.\/data\/schema';/,
  `import { getXPRequiredForLevel, calculateStreak, getNextRankRequirements, getJobEvolution, JOB_EVOLUTION_TREE } from '../data/schema';`
);

// 2. Add job UI state
profileContent = profileContent.replace(
  /const \[calorieBoost, setCalorieBoost\] = useState\(0\);/,
  `const [calorieBoost, setCalorieBoost] = useState(0);
  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState('');`
);

// 3. Add job handling logic
const jobHandler = `
  const handleJobEvolution = async (action: string, jobClass?: string) => {
    try {
      const response = await fetch(\`https://\$\{projectId\}.supabase.co/functions/v1/make-server-fa0e873c/profile/job\`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \$\{accessToken\}\`
        },
        body: JSON.stringify({ action, jobClass })
      });
      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      setProfile(data.profile);
      setJobDialogOpen(false);
      toast.success(data.message);
      if (data.leveledUp) toast.success("You leveled up!");
    } catch (e) {
      toast.error("Failed to awaken job class");
    }
  };
`;

profileContent = profileContent.replace(
  /const handleRegenMana = async \(\) => \{/,
  `${jobHandler}\n\n  const handleRegenMana = async () => {`
);

// 4. Compute Job State
const jobStateCalc = `
  const jobInfo = safeProfile.jobClass ? getJobEvolution(safeProfile.jobClass, safeProfile.level) : null;
  const canFirstJob = !safeProfile.jobClass && safeProfile.level >= 25 && currentRank !== 'E' && currentRank !== 'D' && workoutCount >= 150;
  const canEliteJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass]?.base && safeProfile.level >= 60 && ['B', 'A', 'S', 'National Level'].includes(currentRank) && workoutCount >= 600;
  const canFinalJob = jobInfo && jobInfo.current === JOB_EVOLUTION_TREE[safeProfile.jobClass]?.elite && safeProfile.level >= 100 && ['S', 'National Level'].includes(currentRank) && workoutCount >= 2500;
  const hasJobTrial = canFirstJob || canEliteJob || canFinalJob;
`;

profileContent = profileContent.replace(
  /const prsCount = safeProfile\.personalRecordsCount \|\| 0;/,
  `const prsCount = safeProfile.personalRecordsCount || 0;\n${jobStateCalc}`
);

// 5. Render Job Badges in Header
const jobBadge = `
                  {safeProfile.jobClass && jobInfo && (
                    <Badge variant="outline" className="border-fuchsia-500 text-fuchsia-400">
                      {JOB_EVOLUTION_TREE[safeProfile.jobClass]?.icon} {jobInfo.current}
                    </Badge>
                  )}
`;

profileContent = profileContent.replace(
  /<\/Badge>\n\s*<\/div>\n\s*<\/div>/,
  `</Badge>\n${jobBadge}\n                </div>\n              </div>`
);

// 6. Render Job Trial Button & Progression
const jobProgressionUI = `
          {/* Job System */}
          {(safeProfile.jobClass || hasJobTrial) && (
            <div className="p-4 rounded-lg bg-card/40 border border-fuchsia-500/20 space-y-3">
              <h4 className="text-sm font-bold text-fuchsia-400 flex items-center justify-between tracking-widest uppercase">
                <span className="flex items-center gap-2"><Swords className="w-4 h-4" /> Class Evolution</span>
                {hasJobTrial && (
                  <Button size="sm" className="h-7 text-xs bg-fuchsia-600 hover:bg-fuchsia-500 text-white animate-pulse" onClick={() => setJobDialogOpen(true)}>
                    Take Trial
                  </Button>
                )}
              </h4>
              
              {safeProfile.jobClass && jobInfo && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground mb-1">Current Job</p>
                      <p className="font-bold text-white flex items-center gap-1">
                        {JOB_EVOLUTION_TREE[safeProfile.jobClass]?.icon} {jobInfo.current}
                      </p>
                    </div>
                    {jobInfo.next && (
                      <div>
                        <p className="text-muted-foreground mb-1">Next Evolution</p>
                        <p className="font-bold text-fuchsia-300">{jobInfo.next}</p>
                      </div>
                    )}
                  </div>
                  {jobInfo.next && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress to Evolution</span>
                        <span>{jobInfo.progress}%</span>
                      </div>
                      <Progress value={jobInfo.progress} className="h-1.5 [&>div]:bg-fuchsia-500" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
`;

profileContent = profileContent.replace(
  /\{\/\* Demographics Summary \*\/\}/,
  `${jobProgressionUI}\n\n          {/* Demographics Summary */}`
);

// 7. Render Job Modal
const jobModal = `
      {/* Job Selection Modal */}
      <Dialog open={jobDialogOpen} onOpenChange={setJobDialogOpen}>
        <DialogContent className="bg-background border-fuchsia-500/50 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-fuchsia-400 font-bold tracking-wider">SYSTEM ALERT</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-gray-300">
              {canFirstJob && "You have reached the pinnacle of ordinary growth. It is time to awaken your class."}
              {canEliteJob && "Your prowess has shattered the limits of your base class. Awaken your Elite Evolution."}
              {canFinalJob && "You stand at the apex. Claim your title as Monarch."}
            </p>

            {canFirstJob && (
              <div className="space-y-3">
                {Object.entries(JOB_EVOLUTION_TREE).map(([className, data]) => (
                  <div 
                    key={className}
                    onClick={() => setSelectedJob(className)}
                    className={\`p-3 rounded-lg border cursor-pointer transition-all \${selectedJob === className ? 'border-fuchsia-500 bg-fuchsia-500/20' : 'border-border/50 hover:border-fuchsia-500/50 bg-background/50'}\`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{data.icon}</span>
                      <div>
                        <h4 className="font-bold text-white">{className}</h4>
                        <p className="text-xs text-muted-foreground">Focus: {data.focus}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <Button 
                  className="w-full mt-4 bg-fuchsia-600 hover:bg-fuchsia-500 text-white" 
                  disabled={!selectedJob}
                  onClick={() => handleJobEvolution('first_job', selectedJob)}
                >
                  Accept Awakening
                </Button>
              </div>
            )}

            {canEliteJob && (
              <div className="text-center py-4 space-y-4">
                <div className="text-4xl animate-pulse">{JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.icon}</div>
                <h3 className="text-xl font-bold text-fuchsia-300">
                  Evolution Available: <br/><span className="text-2xl text-white">{JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.elite}</span>
                </h3>
                <Button 
                  className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white" 
                  onClick={() => handleJobEvolution('elite_job')}
                >
                  Undergo Evolution Trial
                </Button>
              </div>
            )}

            {canFinalJob && (
              <div className="text-center py-4 space-y-4">
                <div className="text-4xl animate-pulse">{JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.icon}</div>
                <h3 className="text-xl font-bold text-fuchsia-300">
                  Final Ascension: <br/><span className="text-2xl text-white">{JOB_EVOLUTION_TREE[safeProfile.jobClass || '']?.monarch}</span>
                </h3>
                <Button 
                  className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white" 
                  onClick={() => handleJobEvolution('final_job')}
                >
                  Claim Monarch Title
                </Button>
              </div>
            )}

          </div>
        </DialogContent>
      </Dialog>
`;

profileContent = profileContent.replace(
  /\{\/\* Allocate Stats Modal \*\/\}/,
  `${jobModal}\n\n      {/* Allocate Stats Modal */}`
);

// 8. Achievements List in Profile
const achievementsUI = `
          {/* Achievements */}
          {(safeProfile.achievements && safeProfile.achievements.length > 0) && (
            <div className="space-y-3 p-4 rounded-lg bg-card/40 border border-primary/20">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2 tracking-widest uppercase">
                <Award className="w-4 h-4" /> Hunter Achievements
              </h4>
              <div className="flex flex-wrap gap-2">
                {safeProfile.achievements.map((ach) => (
                  <Badge key={ach} variant="outline" className="bg-primary/10 border-primary/50 text-primary-foreground text-xs">
                    {ach}
                  </Badge>
                ))}
              </div>
            </div>
          )}
`;

profileContent = profileContent.replace(
  /\{\/\* Rank Progress \*\/\}/,
  `${achievementsUI}\n\n          {/* Rank Progress */}`
);


fs.writeFileSync(profilePath, profileContent);
console.log('Profile patched with Job UI successfully');

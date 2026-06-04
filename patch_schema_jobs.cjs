const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'src/app/data/schema.ts');
let schemaContent = fs.readFileSync(schemaPath, 'utf8');

// 1. Update ProfileDTO
if (!schemaContent.includes('jobClass?: string;')) {
  schemaContent = schemaContent.replace(
    /trialsCleared\?: string\[\];/,
    `trialsCleared?: string[];\n  jobClass?: string;\n  jobWorkoutCount?: number;\n  achievements?: string[];`
  );
}

// 2. Add JOB_EVOLUTION_TREE and ACHIEVEMENTS
const jobConstants = `
// ==========================================
// JOB & ACHIEVEMENT SYSTEM
// ==========================================

export const JOB_EVOLUTION_TREE: Record<string, { base: string, elite: string, monarch: string, icon: string, focus: string }> = {
  'Warrior': { base: 'Warrior', elite: 'Berserker', monarch: 'Monarch of Strength', icon: '⚔️', focus: 'Strength' },
  'Ranger': { base: 'Ranger', elite: 'Wind Runner', monarch: 'Monarch of Speed', icon: '🏃', focus: 'Cardio & Endurance' },
  'Calisthenics Hunter': { base: 'Calisthenics Hunter', elite: 'Gravity Master', monarch: 'Monarch of Body Control', icon: '🤸', focus: 'Bodyweight Skills' },
  'Iron Hunter': { base: 'Iron Hunter', elite: 'Titan', monarch: 'Monarch of Power', icon: '🏋️', focus: 'Weight Training' },
  'Hybrid Hunter': { base: 'Hybrid Hunter', elite: 'Battle Master', monarch: 'Monarch of Evolution', icon: '⚡', focus: 'Balanced Growth' }
};

export const ACHIEVEMENTS: Record<string, { xp: number, desc: string }> = {
  'Class Awakened': { xp: 1000, desc: 'Unlock First Job' },
  'Path Chosen': { xp: 2000, desc: 'Complete First Job Trial' },
  'Elite Evolution': { xp: 5000, desc: 'Unlock Second Job' },
  'Master of One Path': { xp: 3000, desc: 'Complete 100 Workouts in your Job Class' },
  'Legend of the Class': { xp: 10000, desc: 'Complete 500 Workouts in your Job Class' },
  'S-Rank Ascension': { xp: 25000, desc: 'Unlock Final Job' },
  'Monarch Candidate': { xp: 50000, desc: 'Reach Level 100' },
  'True Monarch': { xp: 100000, desc: 'Unlock Final Evolution' }
};

export function getJobEvolution(baseJob: string, level: number): { current: string, next: string | null, progress: number } {
  const tree = JOB_EVOLUTION_TREE[baseJob];
  if (!tree) return { current: 'None', next: null, progress: 0 };

  if (level >= 100) {
    return { current: tree.monarch, next: null, progress: 100 };
  } else if (level >= 60) {
    // Elite -> Monarch progress (Level 60 to 100)
    const p = Math.min(100, Math.floor(((level - 60) / 40) * 100));
    return { current: tree.elite, next: tree.monarch, progress: p };
  } else {
    // Base -> Elite progress (Level 25 to 60)
    const p = Math.min(100, Math.floor(((level - 25) / 35) * 100));
    return { current: tree.base, next: tree.elite, progress: p };
  }
}
`;

if (!schemaContent.includes('JOB_EVOLUTION_TREE')) {
  schemaContent = schemaContent + '\n' + jobConstants;
}

fs.writeFileSync(schemaPath, schemaContent);
console.log('schema.ts patched successfully');

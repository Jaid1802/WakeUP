const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/data/exerciseData.ts');

const newContent = `// Exercise database - v4 All Categories Merged Edition
export type Equipment = 'bodyweight' | 'dumbbell' | 'barbell' | 'kettlebell' | 'band' | 'pull-up-bar' | 'rings' | 'machine' | 'cable' | 'none';
export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quadriceps' | 'hamstrings' | 'glutes' | 'calves' | 'core' | 'forearms' | 'full-body' | 'cardio';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'elite';
export type QuestType = 'pushups' | 'squats' | 'running' | null;

export type ExerciseCategory = 
  | 'bodyweight'
  | 'strength_training'
  | 'dumbbells'
  | 'barbells'
  | 'cardio'
  | 'hiit'
  | 'core_abs'
  | 'mobility'
  | 'stretching'
  | 'yoga'
  | 'calisthenics'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'sports'
  | 'home_workouts'
  | 'gym_machines'
  | 'functional_training'
  | 'home_calisthenics'
  | 'gym_workouts'
  | 'sports_activities';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  equipment: Equipment;
  isHomeWorkout: boolean;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  difficulty: Difficulty;
  baseXP: number;
  xpMultiplier: number;
  caloriesPerMinute: number;
  description: string;
  instructions: string[];
  questType: QuestType;
}

export const EQUIPMENT_INFO: Record<Equipment, { label: string; emoji: string }> = {
  'bodyweight': { label: 'Bodyweight', emoji: '🏋️' },
  'dumbbell': { label: 'Dumbbell', emoji: '🏋️‍♂️' },
  'barbell': { label: 'Barbell', emoji: '🪨' },
  'kettlebell': { label: 'Kettlebell', emoji: '🔔' },
  'band': { label: 'Band', emoji: '🔗' },
  'pull-up-bar': { label: 'Pull-up Bar', emoji: '🔩' },
  'rings': { label: 'Rings', emoji: '⭕' },
  'machine': { label: 'Machine', emoji: '⚙️' },
  'cable': { label: 'Cable', emoji: '🔌' },
  'none': { label: 'None', emoji: '🏃' },
};

export const MUSCLE_GROUP_INFO: Record<MuscleGroup, { label: string; color: string }> = {
  'chest': { label: 'Chest', color: '#ef4444' },
  'back': { label: 'Back', color: '#3b82f6' },
  'shoulders': { label: 'Shoulders', color: '#f97316' },
  'biceps': { label: 'Biceps', color: '#8b5cf6' },
  'triceps': { label: 'Triceps', color: '#a855f7' },
  'quadriceps': { label: 'Quads', color: '#22c55e' },
  'hamstrings': { label: 'Hamstrings', color: '#14b8a6' },
  'glutes': { label: 'Glutes', color: '#06b6d4' },
  'calves': { label: 'Calves', color: '#10b981' },
  'core': { label: 'Core', color: '#eab308' },
  'forearms': { label: 'Forearms', color: '#64748b' },
  'full-body': { label: 'Full Body', color: '#f43f5e' },
  'cardio': { label: 'Cardio', color: '#ec4899' },
};

export const CATEGORY_INFO: Record<ExerciseCategory, { label: string; color: string }> = {
  'home_workouts': { label: 'Home Workouts', color: '#3b82f6' },
  'home_calisthenics': { label: 'Home Calisthenics', color: '#8b5cf6' },
  'gym_workouts': { label: 'Gym Workouts', color: '#ef4444' },
  'sports_activities': { label: 'Sports & Activities', color: '#10b981' },
  'bodyweight': { label: 'Bodyweight Basics', color: '#3b82f6' },
  'strength_training': { label: 'Strength Training', color: '#ef4444' },
  'dumbbells': { label: 'Dumbbells', color: '#f97316' },
  'barbells': { label: 'Barbells', color: '#dc2626' },
  'cardio': { label: 'Cardio', color: '#ec4899' },
  'hiit': { label: 'HIIT', color: '#eab308' },
  'core_abs': { label: 'Core & Abs', color: '#22c55e' },
  'mobility': { label: 'Mobility', color: '#8b5cf6' },
  'stretching': { label: 'Stretching', color: '#a855f7' },
  'yoga': { label: 'Yoga', color: '#c084fc' },
  'calisthenics': { label: 'Calisthenics (Legacy)', color: '#0ea5e9' },
  'running': { label: 'Running', color: '#f43f5e' },
  'cycling': { label: 'Cycling', color: '#14b8a6' },
  'swimming': { label: 'Swimming', color: '#06b6d4' },
  'sports': { label: 'Sports (Legacy)', color: '#10b981' },
  'gym_machines': { label: 'Gym Machines', color: '#6b7280' },
  'functional_training': { label: 'Functional Training', color: '#f59e0b' },
};
`;

// Helper to determine if an old exercise is a home workout
function isHomeFriendly(equipment) {
  return ['none', 'bodyweight', 'pull-up-bar', 'band'].includes(equipment);
}

// 1. Load the original 80 exercises from generate_expanded_exercises.cjs
let oldContent = fs.readFileSync(path.join(__dirname, 'generate_expanded_exercises.cjs'), 'utf8');
const startIndex = oldContent.indexOf('const EXERCISES = [');
const endIndex = oldContent.indexOf('];', startIndex) + 2;
const oldExercisesStr = oldContent.slice(startIndex, endIndex).replace('const EXERCISES = ', '');
let oldExercises = eval(oldExercisesStr);

const categoryMap = {
  'strength': 'strength_training',
  'dumbbell': 'dumbbells',
  'core': 'core_abs',
  'flexibility': 'stretching'
};

oldExercises = oldExercises.map(ex => ({
  ...ex,
  category: categoryMap[ex.category] || ex.category,
  isHomeWorkout: isHomeFriendly(ex.equipment)
}));

// 2. Load the 9 extra exercises from patch_exercise_data_categories.cjs
let patchContent = fs.readFileSync(path.join(__dirname, 'patch_exercise_data_categories.cjs'), 'utf8');
const patchStart = patchContent.indexOf('const newExercises = `');
const patchEnd = patchContent.indexOf('`;', patchStart);
// extract everything between the backticks
let extraExercisesStr = patchContent.slice(patchStart + 22, patchEnd).trim();
if (extraExercisesStr.startsWith(',')) extraExercisesStr = extraExercisesStr.substring(1).trim();
if (extraExercisesStr.endsWith('];')) extraExercisesStr = extraExercisesStr.substring(0, extraExercisesStr.length - 2).trim();
extraExercisesStr = '[' + extraExercisesStr + ']';
let extraExercises = JSON.parse(extraExercisesStr);
extraExercises = extraExercises.map(ex => ({
  ...ex,
  isHomeWorkout: isHomeFriendly(ex.equipment)
}));

// 3. Load the 38 new macro category exercises from generate_exerciseData_v3.cjs
let v3Content = fs.readFileSync(path.join(__dirname, 'generate_exerciseData_v3.cjs'), 'utf8');
const v3Start = v3Content.indexOf('export const EXERCISES: Exercise[] = [');
const v3End = v3Content.indexOf('];', v3Start) + 2;
const v3Str = v3Content.slice(v3Start, v3End).replace('export const EXERCISES: Exercise[] = ', '');
let v3Exercises = eval(v3Str);

// Combine all of them
let allExercises = [...oldExercises, ...extraExercises, ...v3Exercises];

// Deduplicate by ID
const uniqueExercises = [];
const seenIds = new Set();
for (const ex of allExercises) {
  if (!seenIds.has(ex.id)) {
    seenIds.add(ex.id);
    uniqueExercises.push(ex);
  }
}

// Generate the final file content
const finalFileContent = newContent + '\\nexport const EXERCISES: Exercise[] = ' + JSON.stringify(uniqueExercises, null, 2) + ';\\n\\n' + `export function filterExercises(options: {
  homeOnly?: boolean;
  noEquipment?: boolean;
  bandsOnly?: boolean;
  pullupBar?: boolean;
  ringsRequired?: boolean;
  gymRequired?: boolean;
  search?: string;
}) {
  return EXERCISES.filter(ex => {
    // 1. Check strict mutually exclusive toggle filters first
    if (options.homeOnly && !ex.isHomeWorkout) return false;
    if (options.gymRequired && ex.isHomeWorkout) return false;
    
    // 2. Check equipment specific flags
    if (options.noEquipment && !(ex.equipment === 'none' || ex.equipment === 'bodyweight')) return false;
    if (options.bandsOnly && ex.equipment !== 'band') return false;
    if (options.pullupBar && ex.equipment !== 'pull-up-bar') return false;
    if (options.ringsRequired && ex.equipment !== 'rings') return false;
    
    // 3. Search query
    if (options.search) {
      const q = options.search.toLowerCase();
      if (!ex.name.toLowerCase().includes(q)) return false;
    }
    
    return true;
  });
}
`;

fs.writeFileSync(targetFile, finalFileContent);
console.log('Successfully generated exerciseData.ts v4 with ' + uniqueExercises.length + ' exercises across 21 categories.');

// Also update the backend DB to ensure it matches
const BE_FILE = path.join(__dirname, 'supabase', 'functions', 'make-server-fa0e873c', 'exercise_db.ts');
const beContent = 'export const EXERCISES = ' + JSON.stringify(
  uniqueExercises.map(e => ({
    id: e.id,
    category: e.category,
    xpMultiplier: e.xpMultiplier,
    caloriesPerMinute: e.caloriesPerMinute
  })), null, 2
) + ';';

fs.writeFileSync(BE_FILE, beContent, 'utf8');
console.log('Successfully updated backend exercise_db.ts');

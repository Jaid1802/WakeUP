const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/data/exerciseData.ts');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Replace ExerciseCategory Type
const newCategoryType = `export type ExerciseCategory = 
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
  | 'functional_training';`;

content = content.replace(/export type ExerciseCategory =[^;]+;/, newCategoryType);

// 2. Replace CATEGORY_INFO
const newCategoryInfo = `export const CATEGORY_INFO: Record<ExerciseCategory, { label: string; color: string }> = {
  'bodyweight': { label: 'Bodyweight', color: '#3b82f6' },
  'strength_training': { label: 'Strength Training', color: '#ef4444' },
  'dumbbells': { label: 'Dumbbells', color: '#f97316' },
  'barbells': { label: 'Barbells', color: '#dc2626' },
  'cardio': { label: 'Cardio', color: '#ec4899' },
  'hiit': { label: 'HIIT', color: '#eab308' },
  'core_abs': { label: 'Core & Abs', color: '#22c55e' },
  'mobility': { label: 'Mobility', color: '#8b5cf6' },
  'stretching': { label: 'Stretching', color: '#a855f7' },
  'yoga': { label: 'Yoga', color: '#c084fc' },
  'calisthenics': { label: 'Calisthenics', color: '#0ea5e9' },
  'running': { label: 'Running', color: '#f43f5e' },
  'cycling': { label: 'Cycling', color: '#14b8a6' },
  'swimming': { label: 'Swimming', color: '#06b6d4' },
  'sports': { label: 'Sports', color: '#10b981' },
  'home_workouts': { label: 'Home Workouts', color: '#64748b' },
  'gym_machines': { label: 'Gym Machines', color: '#6b7280' },
  'functional_training': { label: 'Functional Training', color: '#f59e0b' },
};`;

content = content.replace(/export const CATEGORY_INFO: Record<ExerciseCategory, \{ label: string; color: string \}> = \{[\s\S]*?\};\n/, newCategoryInfo + '\n');

// 3. Remap existing categories in the EXERCISES array
content = content.replace(/"category":\s*"strength"/g, '"category": "strength_training"');
content = content.replace(/"category":\s*"dumbbell"/g, '"category": "dumbbells"');
content = content.replace(/"category":\s*"core"/g, '"category": "core_abs"');
content = content.replace(/"category":\s*"flexibility"/g, '"category": "stretching"');

// 4. Add missing exercises to guarantee at least one per category
const newExercises = `
  ,
  {
    "id": "yg_sun_salutation",
    "name": "Sun Salutation",
    "category": "yoga",
    "equipment": "none",
    "primaryMuscles": ["full-body", "core"],
    "secondaryMuscles": ["shoulders", "back"],
    "difficulty": "beginner",
    "xpMultiplier": 1.0,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Flowing yoga sequence.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "sw_freestyle",
    "name": "Freestyle Swimming",
    "category": "swimming",
    "equipment": "none",
    "primaryMuscles": ["full-body", "cardio"],
    "secondaryMuscles": ["back", "shoulders"],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Continuous lap swimming.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "bb_back_squat",
    "name": "Barbell Back Squat",
    "category": "barbells",
    "equipment": "barbell",
    "primaryMuscles": ["quadriceps", "glutes"],
    "secondaryMuscles": ["core", "back"],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Classic heavy lower body lift.",
    "instructions": [],
    "questType": "squats"
  },
  {
    "id": "ht_kettlebell_swing",
    "name": "Kettlebell Swings",
    "category": "hiit",
    "equipment": "kettlebell",
    "primaryMuscles": ["glutes", "hamstrings", "cardio"],
    "secondaryMuscles": ["core", "shoulders"],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 14,
    "baseXP": 0,
    "description": "Explosive hip hinge movement.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "mo_hip_openers",
    "name": "Hip Openers",
    "category": "mobility",
    "equipment": "none",
    "primaryMuscles": ["glutes", "quadriceps"],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.0,
    "caloriesPerMinute": 3,
    "baseXP": 0,
    "description": "Dynamic hip mobility work.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "ca_muscle_up",
    "name": "Muscle Up",
    "category": "calisthenics",
    "equipment": "pull-up-bar",
    "primaryMuscles": ["back", "chest", "triceps"],
    "secondaryMuscles": ["biceps", "core"],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Explosive pull up into a dip.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_chair_dips",
    "name": "Chair Dips",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "primaryMuscles": ["triceps", "chest"],
    "secondaryMuscles": ["shoulders"],
    "difficulty": "beginner",
    "xpMultiplier": 1.0,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Using a chair for tricep dips.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gm_leg_press",
    "name": "Leg Press",
    "category": "gym_machines",
    "equipment": "machine",
    "primaryMuscles": ["quadriceps", "glutes"],
    "secondaryMuscles": ["hamstrings"],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Machine based heavy leg press.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "ft_battle_ropes",
    "name": "Battle Ropes",
    "category": "functional_training",
    "equipment": "band",
    "primaryMuscles": ["shoulders", "cardio", "core"],
    "secondaryMuscles": ["back", "biceps"],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "High intensity rope conditioning.",
    "instructions": [],
    "questType": null
  }
];`;

content = content.replace(/\n\];/, newExercises);

fs.writeFileSync(targetFile, content);
console.log('Successfully patched exerciseData.ts');

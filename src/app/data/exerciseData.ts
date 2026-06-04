// Exercise database - v4 All Categories Merged Edition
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

export const EXERCISES: Exercise[] = [
  {
    "id": "bw_pushups",
    "name": "Push Ups",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "shoulders",
      "core"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Classic upper body exercise.",
    "instructions": [],
    "questType": "pushups",
    "isHomeWorkout": true
  },
  {
    "id": "bw_squats",
    "name": "Squats",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Fundamental lower body movement.",
    "instructions": [],
    "questType": "squats",
    "isHomeWorkout": true
  },
  {
    "id": "bw_lunges",
    "name": "Lunges",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Unilateral leg strength.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_burpees",
    "name": "Burpees",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Full body explosive movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_plank",
    "name": "Plank",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Static core hold.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_mountain_climbers",
    "name": "Mountain Climbers",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core",
      "cardio"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Dynamic core and cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_jumping_jacks",
    "name": "Jumping Jacks",
    "category": "bodyweight",
    "equipment": "none",
    "primaryMuscles": [
      "cardio"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Full body warmup cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_pullups",
    "name": "Pull Ups",
    "category": "bodyweight",
    "equipment": "pull-up-bar",
    "primaryMuscles": [
      "back",
      "biceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Upper body pulling strength.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_dips",
    "name": "Dips",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "triceps",
      "chest"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Upper body pressing strength.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bw_pike_pushups",
    "name": "Pike Push Ups",
    "category": "bodyweight",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "secondaryMuscles": [
      "chest"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Shoulder focused push up variation.",
    "instructions": [],
    "questType": "pushups",
    "isHomeWorkout": true
  },
  {
    "id": "st_bench_press",
    "name": "Bench Press",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "triceps",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Barbell chest press.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_deadlift",
    "name": "Deadlift",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "back",
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Heavy posterior chain pull.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_squat",
    "name": "Barbell Squat",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "core",
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Heavy lower body push.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_ohp",
    "name": "Overhead Press",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "shoulders"
    ],
    "secondaryMuscles": [
      "triceps",
      "core"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Standing barbell shoulder press.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_barbell_row",
    "name": "Barbell Row",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "back"
    ],
    "secondaryMuscles": [
      "biceps",
      "core"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Bent over heavy row.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_rdl",
    "name": "Romanian Deadlift",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Hamstring focused hinge.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_front_squat",
    "name": "Front Squat",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "quadriceps",
      "core"
    ],
    "secondaryMuscles": [
      "glutes"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Anterior chain loaded squat.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_incline_bench",
    "name": "Incline Bench Press",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "chest",
      "shoulders"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Upper chest focused press.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_hip_thrust",
    "name": "Barbell Hip Thrust",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Glute isolation strength movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "st_sumo_deadlift",
    "name": "Sumo Deadlift",
    "category": "strength_training",
    "equipment": "barbell",
    "primaryMuscles": [
      "glutes",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Wide stance deadlift variation.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_press",
    "name": "Dumbbell Press",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "triceps",
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Dumbbell chest press.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_goblet_squat",
    "name": "Goblet Squat",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Front loaded dumbbell squat.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_bicep_curl",
    "name": "Bicep Curl",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Isolation arm exercise.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_lateral_raise",
    "name": "Lateral Raise",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "shoulders"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Side shoulder isolation.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_tricep_ext",
    "name": "Tricep Extension",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Overhead arm extension.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_lunges",
    "name": "Dumbbell Lunges",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Weighted unilateral leg strength.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_shoulder_press",
    "name": "Dumbbell Shoulder Press",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "shoulders"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Overhead press with dumbbells.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_flyes",
    "name": "Dumbbell Flyes",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Chest isolation movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_rdl",
    "name": "Dumbbell RDL",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Hamstring hinge with dumbbells.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "db_hammer_curl",
    "name": "Hammer Curls",
    "category": "dumbbells",
    "equipment": "dumbbell",
    "primaryMuscles": [
      "biceps",
      "forearms"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Neutral grip bicep curl.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ca_walking",
    "name": "Walking",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Low intensity steady state.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "ca_running",
    "name": "Running",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio"
    ],
    "secondaryMuscles": [
      "quadriceps",
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "High intensity steady state.",
    "instructions": [],
    "questType": "running",
    "isHomeWorkout": true
  },
  {
    "id": "ca_cycling",
    "name": "Cycling",
    "category": "cardio",
    "equipment": "machine",
    "primaryMuscles": [
      "cardio",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Low impact leg cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ca_rowing",
    "name": "Rowing",
    "category": "cardio",
    "equipment": "machine",
    "primaryMuscles": [
      "cardio",
      "back"
    ],
    "secondaryMuscles": [
      "full-body"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Full body cardio machine.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ca_stair_climber",
    "name": "Stair Climber",
    "category": "cardio",
    "equipment": "machine",
    "primaryMuscles": [
      "cardio",
      "glutes",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Steep incline cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ca_jump_rope",
    "name": "Jump Rope",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "calves"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Explosive bounding cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "ca_elliptical",
    "name": "Elliptical",
    "category": "cardio",
    "equipment": "machine",
    "primaryMuscles": [
      "cardio",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "glutes"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Low impact full body cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ca_boxing",
    "name": "Boxing / Heavy Bag",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "shoulders",
      "core"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "High intensity striking cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "ca_aerobics",
    "name": "Aerobics",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Guided rhythmic cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "ca_dancing",
    "name": "Dancing",
    "category": "cardio",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "full-body"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Fun full body movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hi_tabata",
    "name": "Tabata",
    "category": "hiit",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 14,
    "baseXP": 0,
    "description": "20s on, 10s off intervals.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hi_sprints",
    "name": "Sprint Intervals",
    "category": "hiit",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 15,
    "baseXP": 0,
    "description": "Max effort sprint bursts.",
    "instructions": [],
    "questType": "running",
    "isHomeWorkout": true
  },
  {
    "id": "hi_burpee_circuit",
    "name": "Burpee Circuits",
    "category": "hiit",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 13,
    "baseXP": 0,
    "description": "Continuous burpee intervals.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hi_emom",
    "name": "EMOM Workouts",
    "category": "hiit",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Every minute on the minute work.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hi_kettlebell_swings",
    "name": "Kettlebell Swings",
    "category": "hiit",
    "equipment": "kettlebell",
    "primaryMuscles": [
      "glutes",
      "hamstrings",
      "cardio"
    ],
    "secondaryMuscles": [
      "core",
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 14,
    "baseXP": 0,
    "description": "Explosive hip hinge interval.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "hi_box_jumps",
    "name": "Box Jumps",
    "category": "hiit",
    "equipment": "none",
    "primaryMuscles": [
      "quadriceps",
      "calves",
      "cardio"
    ],
    "secondaryMuscles": [
      "glutes"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Plyometric box bounding.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hi_battle_ropes",
    "name": "Battle Ropes",
    "category": "hiit",
    "equipment": "machine",
    "primaryMuscles": [
      "shoulders",
      "core",
      "cardio"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 13,
    "baseXP": 0,
    "description": "Upper body endurance intervals.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "hi_sled_push",
    "name": "Sled Push",
    "category": "hiit",
    "equipment": "machine",
    "primaryMuscles": [
      "quadriceps",
      "glutes",
      "cardio"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 15,
    "baseXP": 0,
    "description": "Heavy loaded sprint intervals.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "hi_assault_bike",
    "name": "Assault Bike",
    "category": "hiit",
    "equipment": "machine",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 16,
    "baseXP": 0,
    "description": "Max effort air bike sprints.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "hi_mountain_climber_intervals",
    "name": "Mountain Climber HIIT",
    "category": "hiit",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core",
      "cardio"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Fast paced core intervals.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_crunches",
    "name": "Crunches",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Basic abdominal flexion.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_leg_raises",
    "name": "Leg Raises",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Lower abdominal focus.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_russian_twists",
    "name": "Russian Twists",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Rotational core work.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_plank_vars",
    "name": "Plank Variations",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Side planks, up-downs, etc.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_bicycle",
    "name": "Bicycle Crunches",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Cross-body abdominal flexion.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_dead_bugs",
    "name": "Dead Bugs",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Anti-extension core control.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_v_ups",
    "name": "V-Ups",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Simultaneous upper/lower crunch.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_flutter_kicks",
    "name": "Flutter Kicks",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "quadriceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Continuous lower ab engagement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_hollow_hold",
    "name": "Hollow Body Hold",
    "category": "core_abs",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Gymnastic static core strength.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "co_cable_crunch",
    "name": "Cable Crunch",
    "category": "core_abs",
    "equipment": "cable",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Weighted abdominal flexion.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "fl_stretching",
    "name": "Stretching",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 3,
    "baseXP": 0,
    "description": "Static and dynamic stretches.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_yoga",
    "name": "Yoga",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "core"
    ],
    "secondaryMuscles": [
      "shoulders",
      "glutes"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Flows and static holds.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_mobility",
    "name": "Mobility Drills",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Joint mobility work.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_pilates",
    "name": "Pilates",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "core",
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Controlled movement and breathing.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_foam_rolling",
    "name": "Foam Rolling",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 2,
    "baseXP": 0,
    "description": "Self-myofascial release.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_tai_chi",
    "name": "Tai Chi",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 3,
    "baseXP": 0,
    "description": "Slow, graceful movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_active_recovery",
    "name": "Active Recovery",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Light movement to promote blood flow.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_pigeon_pose",
    "name": "Pigeon Pose",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 2,
    "baseXP": 0,
    "description": "Deep hip opening stretch.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_cat_cow",
    "name": "Cat Cow",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "back",
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 2,
    "baseXP": 0,
    "description": "Spinal mobility flow.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "fl_dynamic_stretching",
    "name": "Dynamic Stretching",
    "category": "stretching",
    "equipment": "none",
    "primaryMuscles": [
      "full-body"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Movement-based warmup.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_swimming",
    "name": "Swimming",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [
      "back",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Full body aquatic cardio.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_football",
    "name": "Football",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "glutes"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Soccer/Football match.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_basketball",
    "name": "Basketball",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps",
      "calves"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Court basketball.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_tennis",
    "name": "Tennis",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "shoulders"
    ],
    "secondaryMuscles": [
      "core",
      "quadriceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Racquet sport.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_badminton",
    "name": "Badminton",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "calves"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Racquet sport.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_hiking",
    "name": "Hiking",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Outdoor trail walking.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_martial_arts",
    "name": "Martial Arts",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio",
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 13,
    "baseXP": 0,
    "description": "Combat sports training.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_rock_climbing",
    "name": "Rock Climbing",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "back",
      "forearms",
      "core"
    ],
    "secondaryMuscles": [
      "full-body"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Ascending vertical surfaces.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_volleyball",
    "name": "Volleyball",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps",
      "shoulders"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Court or beach volleyball.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sp_cycling_outdoor",
    "name": "Outdoor Cycling",
    "category": "sports",
    "equipment": "none",
    "primaryMuscles": [
      "cardio",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Road or mountain biking.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "yg_sun_salutation",
    "name": "Sun Salutation",
    "category": "yoga",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "core"
    ],
    "secondaryMuscles": [
      "shoulders",
      "back"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Flowing yoga sequence.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "sw_freestyle",
    "name": "Freestyle Swimming",
    "category": "swimming",
    "equipment": "none",
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [
      "back",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Continuous lap swimming.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "bb_back_squat",
    "name": "Barbell Back Squat",
    "category": "barbells",
    "equipment": "barbell",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "core",
      "back"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Classic heavy lower body lift.",
    "instructions": [],
    "questType": "squats",
    "isHomeWorkout": false
  },
  {
    "id": "ht_kettlebell_swing",
    "name": "Kettlebell Swings",
    "category": "hiit",
    "equipment": "kettlebell",
    "primaryMuscles": [
      "glutes",
      "hamstrings",
      "cardio"
    ],
    "secondaryMuscles": [
      "core",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 14,
    "baseXP": 0,
    "description": "Explosive hip hinge movement.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "mo_hip_openers",
    "name": "Hip Openers",
    "category": "mobility",
    "equipment": "none",
    "primaryMuscles": [
      "glutes",
      "quadriceps"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 3,
    "baseXP": 0,
    "description": "Dynamic hip mobility work.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "ca_muscle_up",
    "name": "Muscle Up",
    "category": "calisthenics",
    "equipment": "pull-up-bar",
    "primaryMuscles": [
      "back",
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "biceps",
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Explosive pull up into a dip.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hw_chair_dips",
    "name": "Chair Dips",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "primaryMuscles": [
      "triceps",
      "chest"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Using a chair for tricep dips.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "gm_leg_press",
    "name": "Leg Press",
    "category": "gym_machines",
    "equipment": "machine",
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Machine based heavy leg press.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": false
  },
  {
    "id": "ft_battle_ropes",
    "name": "Battle Ropes",
    "category": "functional_training",
    "equipment": "band",
    "primaryMuscles": [
      "shoulders",
      "cardio",
      "core"
    ],
    "secondaryMuscles": [
      "back",
      "biceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "High intensity rope conditioning.",
    "instructions": [],
    "questType": null,
    "isHomeWorkout": true
  },
  {
    "id": "hw_pushup",
    "name": "Push-Up",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "shoulders",
      "core"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Classic chest exercise.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hw_squat",
    "name": "Bodyweight Squat",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Fundamental lower body movement.",
    "instructions": [],
    "questType": "squats"
  },
  {
    "id": "hw_lunge",
    "name": "Lunges",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Unilateral leg strength.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_jump_squat",
    "name": "Jump Squats",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps",
      "glutes",
      "cardio"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Explosive jump.",
    "instructions": [],
    "questType": "squats"
  },
  {
    "id": "hw_burpee",
    "name": "Burpees",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Full body explosive movement.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_mountain_climber",
    "name": "Mountain Climbers",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core",
      "cardio"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Dynamic core and cardio.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_plank",
    "name": "Plank",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Static core hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_side_plank",
    "name": "Side Plank",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Oblique focused static hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_crunches",
    "name": "Crunches",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Core flexion.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_leg_raises",
    "name": "Leg Raises",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Lower core focused.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_bicycle_crunches",
    "name": "Bicycle Crunches",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Rotational core movement.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_glute_bridges",
    "name": "Glute Bridges",
    "category": "home_workouts",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Glute activation.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_high_knees",
    "name": "High Knees",
    "category": "home_workouts",
    "equipment": "none",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "cardio",
      "core"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Cardio in place.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_jumping_jacks",
    "name": "Jumping Jacks",
    "category": "home_workouts",
    "equipment": "none",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "cardio"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Full body warmup.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hw_wall_sit",
    "name": "Wall Sit",
    "category": "home_workouts",
    "equipment": "none",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps"
    ],
    "secondaryMuscles": [
      "glutes"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Static leg hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_incline_pushup",
    "name": "Incline Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Easier push-up progression.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_knee_pushup",
    "name": "Knee Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Floor push-up regression.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_dead_hang",
    "name": "Dead Hang",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "forearms",
      "back"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Grip and shoulder mobility.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_hollow_hold",
    "name": "Hollow Hold",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "beginner",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 5,
    "baseXP": 0,
    "description": "Fundamental gymnastics core hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_bear_crawl",
    "name": "Bear Crawl",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "full-body",
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Animal flow movement.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_crab_walk",
    "name": "Crab Walk",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "triceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Reverse animal flow.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_diamond_pushup",
    "name": "Diamond Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "triceps",
      "chest"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Tricep dominant push-up.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_archer_pushup",
    "name": "Archer Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Unilateral pushing strength.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_pullup",
    "name": "Pull-Up",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back",
      "biceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.4,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Vertical pulling strength.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_chinup",
    "name": "Chin-Up",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "biceps",
      "back"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.4,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Supinated vertical pull.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_australian_row",
    "name": "Australian Row",
    "category": "home_calisthenics",
    "equipment": "rings",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back"
    ],
    "secondaryMuscles": [
      "biceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Horizontal bodyweight row.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_pike_pushup",
    "name": "Pike Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "secondaryMuscles": [
      "chest"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Overhead pressing progression.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_bulgarian_split_squat",
    "name": "Bulgarian Split Squat",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.4,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Unilateral leg strength.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_lsit",
    "name": "L-Sit",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core",
      "triceps"
    ],
    "secondaryMuscles": [
      "quadriceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Isometric core and compression hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_archer_pullup",
    "name": "Archer Pull-Up",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back",
      "biceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 2,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Unilateral pulling progression.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_muscle_up",
    "name": "Muscle-Up",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back",
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "biceps",
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 2.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Explosive pull into a dip.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_handstand",
    "name": "Handstand",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "shoulders",
      "core"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.8,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Inverted balance hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_handstand_pushup",
    "name": "Handstand Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 2.5,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Vertical bodyweight press.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "hc_pistol_squat",
    "name": "Pistol Squat",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 2.2,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Single leg deep squat.",
    "instructions": [],
    "questType": "squats"
  },
  {
    "id": "hc_dragon_flag",
    "name": "Dragon Flag",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 2,
    "caloriesPerMinute": 8,
    "baseXP": 0,
    "description": "Advanced core lever.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_front_lever",
    "name": "Front Lever",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back",
      "core"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "difficulty": "elite",
    "xpMultiplier": 3.5,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Static horizontal back lever.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_back_lever",
    "name": "Back Lever",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "core",
      "back"
    ],
    "secondaryMuscles": [
      "biceps"
    ],
    "difficulty": "elite",
    "xpMultiplier": 3,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Static horizontal prone lever.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_human_flag",
    "name": "Human Flag",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core",
      "shoulders"
    ],
    "secondaryMuscles": [
      "back"
    ],
    "difficulty": "elite",
    "xpMultiplier": 4,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Lateral static hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_straddle_planche",
    "name": "Straddle Planche",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "shoulders",
      "core"
    ],
    "secondaryMuscles": [
      "chest",
      "triceps"
    ],
    "difficulty": "elite",
    "xpMultiplier": 4,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Straight arm static horizontal hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_full_planche",
    "name": "Full Planche",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "shoulders",
      "core",
      "chest"
    ],
    "secondaryMuscles": [
      "triceps",
      "glutes"
    ],
    "difficulty": "elite",
    "xpMultiplier": 5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "The ultimate straight arm hold.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_one_arm_pullup",
    "name": "One Arm Pull-Up",
    "category": "home_calisthenics",
    "equipment": "pull-up-bar",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "back",
      "biceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "elite",
    "xpMultiplier": 5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Unilateral vertical pulling mastery.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "hc_one_arm_pushup",
    "name": "One Arm Push-Up",
    "category": "home_calisthenics",
    "equipment": "bodyweight",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "chest",
      "triceps",
      "core"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "elite",
    "xpMultiplier": 3.5,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Unilateral pressing mastery.",
    "instructions": [],
    "questType": "pushups"
  },
  {
    "id": "gw_bench_press",
    "name": "Bench Press",
    "category": "gym_workouts",
    "equipment": "barbell",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "triceps",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Heavy barbell press.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gw_deadlift",
    "name": "Deadlift",
    "category": "gym_workouts",
    "equipment": "barbell",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "back",
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Posterior chain pull.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gw_leg_press",
    "name": "Leg Press",
    "category": "gym_workouts",
    "equipment": "machine",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "quadriceps",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Machine lower body push.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gw_cable_flyes",
    "name": "Cable Flyes",
    "category": "gym_workouts",
    "equipment": "cable",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Constant tension chest isolation.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gw_lat_pulldown",
    "name": "Lat Pulldown",
    "category": "gym_workouts",
    "equipment": "machine",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "back"
    ],
    "secondaryMuscles": [
      "biceps"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 6,
    "baseXP": 0,
    "description": "Vertical machine pull.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "gw_dumbbell_row",
    "name": "Dumbbell Row",
    "category": "gym_workouts",
    "equipment": "dumbbell",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "back"
    ],
    "secondaryMuscles": [
      "biceps"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 7,
    "baseXP": 0,
    "description": "Unilateral horizontal pull.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "sa_running",
    "name": "Running",
    "category": "sports_activities",
    "equipment": "none",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "cardio"
    ],
    "secondaryMuscles": [
      "quadriceps",
      "calves"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.2,
    "caloriesPerMinute": 11,
    "baseXP": 0,
    "description": "Outdoor or treadmill running.",
    "instructions": [],
    "questType": "running"
  },
  {
    "id": "sa_cycling",
    "name": "Cycling",
    "category": "sports_activities",
    "equipment": "machine",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "cardio",
      "quadriceps"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1.1,
    "caloriesPerMinute": 9,
    "baseXP": 0,
    "description": "Biking.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "sa_swimming",
    "name": "Swimming",
    "category": "sports_activities",
    "equipment": "none",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "full-body",
      "cardio"
    ],
    "secondaryMuscles": [
      "back",
      "shoulders"
    ],
    "difficulty": "intermediate",
    "xpMultiplier": 1.3,
    "caloriesPerMinute": 10,
    "baseXP": 0,
    "description": "Pool laps.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "sa_yoga",
    "name": "Yoga Session",
    "category": "sports_activities",
    "equipment": "none",
    "isHomeWorkout": true,
    "primaryMuscles": [
      "core",
      "full-body"
    ],
    "secondaryMuscles": [
      "shoulders"
    ],
    "difficulty": "beginner",
    "xpMultiplier": 1,
    "caloriesPerMinute": 4,
    "baseXP": 0,
    "description": "Flexibility and balance.",
    "instructions": [],
    "questType": null
  },
  {
    "id": "sa_martial_arts",
    "name": "Martial Arts",
    "category": "sports_activities",
    "equipment": "none",
    "isHomeWorkout": false,
    "primaryMuscles": [
      "full-body",
      "cardio",
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "advanced",
    "xpMultiplier": 1.5,
    "caloriesPerMinute": 12,
    "baseXP": 0,
    "description": "Combat sports training.",
    "instructions": [],
    "questType": null
  }
];

export function filterExercises(options: {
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

const fs = require('fs');
const path = require('path');

const content = `// Exercise database - Expanded Edition
export type Equipment = 'bodyweight' | 'dumbbell' | 'barbell' | 'kettlebell' | 'band' | 'pull-up-bar' | 'machine' | 'cable' | 'none';
export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quadriceps' | 'hamstrings' | 'glutes' | 'calves' | 'core' | 'forearms' | 'full-body' | 'cardio';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseCategory = 'bodyweight' | 'strength' | 'dumbbell' | 'cardio' | 'hiit' | 'core' | 'flexibility' | 'sports';
export type QuestType = 'pushups' | 'squats' | 'running' | null;

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  equipment: Equipment;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  difficulty: Difficulty;
  baseXP: number; // Keeping for legacy, but not used in new formula
  xpMultiplier: number;
  caloriesPerMinute: number; // Base calories burned per minute of active effort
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
  'bodyweight': { label: 'Bodyweight', color: '#3b82f6' },
  'strength': { label: 'Strength Training', color: '#ef4444' },
  'dumbbell': { label: 'Dumbbell Workouts', color: '#f97316' },
  'cardio': { label: 'Cardio', color: '#ec4899' },
  'hiit': { label: 'HIIT', color: '#eab308' },
  'core': { label: 'Core', color: '#22c55e' },
  'flexibility': { label: 'Flexibility & Mobility', color: '#8b5cf6' },
  'sports': { label: 'Sports & Activities', color: '#06b6d4' },
};

// MULTIPLIERS (As requested)
// Bodyweight = 1.0x
// Cardio = 1.1x
// Strength = 1.2x (also Dumbbell)
// HIIT = 1.5x
// Sports = 1.3x
// Core = 1.0x
// Flexibility = 1.0x

export const EXERCISES: Exercise[] = [
  // 1. BODYWEIGHT
  { id: 'bw_pushups', name: 'Push Ups', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders', 'core'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Classic upper body exercise.', instructions: [], questType: 'pushups' },
  { id: 'bw_squats', name: 'Squats', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 9, baseXP: 0, description: 'Fundamental lower body movement.', instructions: [], questType: 'squats' },
  { id: 'bw_lunges', name: 'Lunges', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Unilateral leg strength.', instructions: [], questType: null },
  { id: 'bw_burpees', name: 'Burpees', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Full body explosive movement.', instructions: [], questType: null },
  { id: 'bw_plank', name: 'Plank', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Static core hold.', instructions: [], questType: null },
  { id: 'bw_mountain_climbers', name: 'Mountain Climbers', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['core', 'cardio'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 10, baseXP: 0, description: 'Dynamic core and cardio.', instructions: [], questType: null },
  { id: 'bw_jumping_jacks', name: 'Jumping Jacks', category: 'bodyweight', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Full body warmup cardio.', instructions: [], questType: null },
  { id: 'bw_pullups', name: 'Pull Ups', category: 'bodyweight', equipment: 'pull-up-bar', primaryMuscles: ['back', 'biceps'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.0, caloriesPerMinute: 9, baseXP: 0, description: 'Upper body pulling strength.', instructions: [], questType: null },
  { id: 'bw_dips', name: 'Dips', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['triceps', 'chest'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Upper body pressing strength.', instructions: [], questType: null },

  // 2. STRENGTH TRAINING
  { id: 'st_bench_press', name: 'Bench Press', category: 'strength', equipment: 'barbell', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Barbell chest press.', instructions: [], questType: null },
  { id: 'st_deadlift', name: 'Deadlift', category: 'strength', equipment: 'barbell', primaryMuscles: ['back', 'hamstrings', 'glutes'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Heavy posterior chain pull.', instructions: [], questType: null },
  { id: 'st_squat', name: 'Barbell Squat', category: 'strength', equipment: 'barbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core', 'back'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Heavy lower body push.', instructions: [], questType: null },
  { id: 'st_ohp', name: 'Overhead Press', category: 'strength', equipment: 'barbell', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps', 'core'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Standing barbell shoulder press.', instructions: [], questType: null },
  { id: 'st_barbell_row', name: 'Barbell Row', category: 'strength', equipment: 'barbell', primaryMuscles: ['back'], secondaryMuscles: ['biceps', 'core'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Bent over heavy row.', instructions: [], questType: null },
  { id: 'st_rdl', name: 'Romanian Deadlift', category: 'strength', equipment: 'barbell', primaryMuscles: ['hamstrings', 'glutes'], secondaryMuscles: ['back'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Hamstring focused hinge.', instructions: [], questType: null },

  // 3. DUMBBELL WORKOUTS
  { id: 'db_press', name: 'Dumbbell Press', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Dumbbell chest press.', instructions: [], questType: null },
  { id: 'db_goblet_squat', name: 'Goblet Squat', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Front loaded dumbbell squat.', instructions: [], questType: null },
  { id: 'db_bicep_curl', name: 'Bicep Curl', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Isolation arm exercise.', instructions: [], questType: null },
  { id: 'db_lateral_raise', name: 'Lateral Raise', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['shoulders'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Side shoulder isolation.', instructions: [], questType: null },
  { id: 'db_tricep_ext', name: 'Tricep Extension', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['triceps'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Overhead arm extension.', instructions: [], questType: null },

  // 4. CARDIO
  { id: 'ca_walking', name: 'Walking', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 5, baseXP: 0, description: 'Low intensity steady state.', instructions: [], questType: null },
  { id: 'ca_running', name: 'Running', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['quadriceps', 'calves'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 11, baseXP: 0, description: 'High intensity steady state.', instructions: [], questType: 'running' },
  { id: 'ca_cycling', name: 'Cycling', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 9, baseXP: 0, description: 'Low impact leg cardio.', instructions: [], questType: null },
  { id: 'ca_rowing', name: 'Rowing', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'back'], secondaryMuscles: ['full-body'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 10, baseXP: 0, description: 'Full body cardio machine.', instructions: [], questType: null },
  { id: 'ca_stair_climber', name: 'Stair Climber', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'glutes', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 10, baseXP: 0, description: 'Steep incline cardio.', instructions: [], questType: null },
  { id: 'ca_jump_rope', name: 'Jump Rope', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 12, baseXP: 0, description: 'Explosive bounding cardio.', instructions: [], questType: null },

  // 5. HIIT
  { id: 'hi_tabata', name: 'Tabata', category: 'hiit', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 14, baseXP: 0, description: '20s on, 10s off intervals.', instructions: [], questType: null },
  { id: 'hi_sprints', name: 'Sprint Intervals', category: 'hiit', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'glutes'], secondaryMuscles: ['calves'], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 15, baseXP: 0, description: 'Max effort sprint bursts.', instructions: [], questType: 'running' },
  { id: 'hi_burpee_circuit', name: 'Burpee Circuits', category: 'hiit', equipment: 'bodyweight', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 13, baseXP: 0, description: 'Continuous burpee intervals.', instructions: [], questType: null },
  { id: 'hi_emom', name: 'EMOM Workouts', category: 'hiit', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Every minute on the minute work.', instructions: [], questType: null },

  // 6. CORE
  { id: 'co_crunches', name: 'Crunches', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Basic abdominal flexion.', instructions: [], questType: null },
  { id: 'co_leg_raises', name: 'Leg Raises', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Lower abdominal focus.', instructions: [], questType: null },
  { id: 'co_russian_twists', name: 'Russian Twists', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Rotational core work.', instructions: [], questType: null },
  { id: 'co_plank_vars', name: 'Plank Variations', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Side planks, up-downs, etc.', instructions: [], questType: null },
  { id: 'co_bicycle', name: 'Bicycle Crunches', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Cross-body abdominal flexion.', instructions: [], questType: null },

  // 7. FLEXIBILITY & MOBILITY
  { id: 'fl_stretching', name: 'Stretching', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 3, baseXP: 0, description: 'Static and dynamic stretches.', instructions: [], questType: null },
  { id: 'fl_yoga', name: 'Yoga', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body', 'core'], secondaryMuscles: ['shoulders', 'glutes'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Flows and static holds.', instructions: [], questType: null },
  { id: 'fl_mobility', name: 'Mobility Drills', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Joint mobility work.', instructions: [], questType: null },

  // 8. SPORTS & ACTIVITIES
  { id: 'sp_swimming', name: 'Swimming', category: 'sports', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: ['back', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 11, baseXP: 0, description: 'Full body aquatic cardio.', instructions: [], questType: null },
  { id: 'sp_football', name: 'Football', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['glutes'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 12, baseXP: 0, description: 'Soccer/Football match.', instructions: [], questType: null },
  { id: 'sp_basketball', name: 'Basketball', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 12, baseXP: 0, description: 'Court basketball.', instructions: [], questType: null },
  { id: 'sp_tennis', name: 'Tennis', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'shoulders'], secondaryMuscles: ['core', 'quadriceps'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 11, baseXP: 0, description: 'Racquet sport.', instructions: [], questType: null },
  { id: 'sp_badminton', name: 'Badminton', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 9, baseXP: 0, description: 'Racquet sport.', instructions: [], questType: null },
  { id: 'sp_hiking', name: 'Hiking', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'glutes'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.3, caloriesPerMinute: 8, baseXP: 0, description: 'Outdoor trail walking.', instructions: [], questType: null },
];
`;

fs.writeFileSync(path.join(__dirname, 'src', 'app', 'data', 'exerciseData.ts'), content, 'utf8');
console.log('Exercise database updated!');

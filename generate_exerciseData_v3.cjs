const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/data/exerciseData.ts');

const newContent = `// Exercise database - v3 Home & Macro Categories Edition
export type Equipment = 'bodyweight' | 'dumbbell' | 'barbell' | 'kettlebell' | 'band' | 'pull-up-bar' | 'rings' | 'machine' | 'cable' | 'none';
export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quadriceps' | 'hamstrings' | 'glutes' | 'calves' | 'core' | 'forearms' | 'full-body' | 'cardio';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'elite';
export type ExerciseCategory = 
  | 'home_workouts'
  | 'home_calisthenics'
  | 'gym_workouts'
  | 'sports_activities';
export type QuestType = 'pushups' | 'squats' | 'running' | null;

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  equipment: Equipment;
  isHomeWorkout: boolean;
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
};

export const EXERCISES: Exercise[] = [
  // ================= HOME WORKOUTS (NO EQUIPMENT) =================
  { id: 'hw_pushup', name: 'Push-Up', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders', 'core'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Classic chest exercise.', instructions: [], questType: 'pushups' },
  { id: 'hw_squat', name: 'Bodyweight Squat', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 9, baseXP: 0, description: 'Fundamental lower body movement.', instructions: [], questType: 'squats' },
  { id: 'hw_lunge', name: 'Lunges', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Unilateral leg strength.', instructions: [], questType: null },
  { id: 'hw_jump_squat', name: 'Jump Squats', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['quadriceps', 'glutes', 'cardio'], secondaryMuscles: ['calves'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 11, baseXP: 0, description: 'Explosive jump.', instructions: [], questType: 'squats' },
  { id: 'hw_burpee', name: 'Burpees', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Full body explosive movement.', instructions: [], questType: null },
  { id: 'hw_mountain_climber', name: 'Mountain Climbers', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core', 'cardio'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 10, baseXP: 0, description: 'Dynamic core and cardio.', instructions: [], questType: null },
  { id: 'hw_plank', name: 'Plank', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Static core hold.', instructions: [], questType: null },
  { id: 'hw_side_plank', name: 'Side Plank', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Oblique focused static hold.', instructions: [], questType: null },
  { id: 'hw_crunches', name: 'Crunches', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Core flexion.', instructions: [], questType: null },
  { id: 'hw_leg_raises', name: 'Leg Raises', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Lower core focused.', instructions: [], questType: null },
  { id: 'hw_bicycle_crunches', name: 'Bicycle Crunches', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 7, baseXP: 0, description: 'Rotational core movement.', instructions: [], questType: null },
  { id: 'hw_glute_bridges', name: 'Glute Bridges', category: 'home_workouts', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Glute activation.', instructions: [], questType: null },
  { id: 'hw_high_knees', name: 'High Knees', category: 'home_workouts', equipment: 'none', isHomeWorkout: true, primaryMuscles: ['cardio', 'core'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 11, baseXP: 0, description: 'Cardio in place.', instructions: [], questType: null },
  { id: 'hw_jumping_jacks', name: 'Jumping Jacks', category: 'home_workouts', equipment: 'none', isHomeWorkout: true, primaryMuscles: ['cardio'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Full body warmup.', instructions: [], questType: null },
  { id: 'hw_wall_sit', name: 'Wall Sit', category: 'home_workouts', equipment: 'none', isHomeWorkout: true, primaryMuscles: ['quadriceps'], secondaryMuscles: ['glutes'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Static leg hold.', instructions: [], questType: null },

  // ================= HOME CALISTHENICS =================
  // Beginner
  { id: 'hc_incline_pushup', name: 'Incline Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Easier push-up progression.', instructions: [], questType: 'pushups' },
  { id: 'hc_knee_pushup', name: 'Knee Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Floor push-up regression.', instructions: [], questType: 'pushups' },
  { id: 'hc_dead_hang', name: 'Dead Hang', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['forearms', 'back'], secondaryMuscles: ['core'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Grip and shoulder mobility.', instructions: [], questType: null },
  { id: 'hc_hollow_hold', name: 'Hollow Hold', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 5, baseXP: 0, description: 'Fundamental gymnastics core hold.', instructions: [], questType: null },
  { id: 'hc_bear_crawl', name: 'Bear Crawl', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['full-body', 'core'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 8, baseXP: 0, description: 'Animal flow movement.', instructions: [], questType: null },
  { id: 'hc_crab_walk', name: 'Crab Walk', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['triceps', 'glutes'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 7, baseXP: 0, description: 'Reverse animal flow.', instructions: [], questType: null },

  // Intermediate
  { id: 'hc_diamond_pushup', name: 'Diamond Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['triceps', 'chest'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 8, baseXP: 0, description: 'Tricep dominant push-up.', instructions: [], questType: 'pushups' },
  { id: 'hc_archer_pushup', name: 'Archer Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 9, baseXP: 0, description: 'Unilateral pushing strength.', instructions: [], questType: 'pushups' },
  { id: 'hc_pullup', name: 'Pull-Up', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['back', 'biceps'], secondaryMuscles: ['core'], difficulty: 'intermediate', xpMultiplier: 1.4, caloriesPerMinute: 9, baseXP: 0, description: 'Vertical pulling strength.', instructions: [], questType: null },
  { id: 'hc_chinup', name: 'Chin-Up', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['biceps', 'back'], secondaryMuscles: ['core'], difficulty: 'intermediate', xpMultiplier: 1.4, caloriesPerMinute: 9, baseXP: 0, description: 'Supinated vertical pull.', instructions: [], questType: null },
  { id: 'hc_australian_row', name: 'Australian Row', category: 'home_calisthenics', equipment: 'rings', isHomeWorkout: true, primaryMuscles: ['back'], secondaryMuscles: ['biceps'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Horizontal bodyweight row.', instructions: [], questType: null },
  { id: 'hc_pike_pushup', name: 'Pike Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['shoulders', 'triceps'], secondaryMuscles: ['chest'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 8, baseXP: 0, description: 'Overhead pressing progression.', instructions: [], questType: 'pushups' },
  { id: 'hc_bulgarian_split_squat', name: 'Bulgarian Split Squat', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core'], difficulty: 'intermediate', xpMultiplier: 1.4, caloriesPerMinute: 9, baseXP: 0, description: 'Unilateral leg strength.', instructions: [], questType: null },
  { id: 'hc_lsit', name: 'L-Sit', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core', 'triceps'], secondaryMuscles: ['quadriceps'], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 8, baseXP: 0, description: 'Isometric core and compression hold.', instructions: [], questType: null },

  // Advanced
  { id: 'hc_archer_pullup', name: 'Archer Pull-Up', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['back', 'biceps'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 2.0, caloriesPerMinute: 11, baseXP: 0, description: 'Unilateral pulling progression.', instructions: [], questType: null },
  { id: 'hc_muscle_up', name: 'Muscle-Up', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['back', 'chest', 'triceps'], secondaryMuscles: ['biceps', 'core'], difficulty: 'advanced', xpMultiplier: 2.5, caloriesPerMinute: 12, baseXP: 0, description: 'Explosive pull into a dip.', instructions: [], questType: null },
  { id: 'hc_handstand', name: 'Handstand', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['shoulders', 'core'], secondaryMuscles: ['forearms'], difficulty: 'advanced', xpMultiplier: 1.8, caloriesPerMinute: 7, baseXP: 0, description: 'Inverted balance hold.', instructions: [], questType: null },
  { id: 'hc_handstand_pushup', name: 'Handstand Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['shoulders', 'triceps'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 2.5, caloriesPerMinute: 10, baseXP: 0, description: 'Vertical bodyweight press.', instructions: [], questType: 'pushups' },
  { id: 'hc_pistol_squat', name: 'Pistol Squat', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 2.2, caloriesPerMinute: 10, baseXP: 0, description: 'Single leg deep squat.', instructions: [], questType: 'squats' },
  { id: 'hc_dragon_flag', name: 'Dragon Flag', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['core'], secondaryMuscles: ['back'], difficulty: 'advanced', xpMultiplier: 2.0, caloriesPerMinute: 8, baseXP: 0, description: 'Advanced core lever.', instructions: [], questType: null },

  // Elite
  { id: 'hc_front_lever', name: 'Front Lever', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['back', 'core'], secondaryMuscles: ['triceps'], difficulty: 'elite', xpMultiplier: 3.5, caloriesPerMinute: 10, baseXP: 0, description: 'Static horizontal back lever.', instructions: [], questType: null },
  { id: 'hc_back_lever', name: 'Back Lever', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['chest', 'core', 'back'], secondaryMuscles: ['biceps'], difficulty: 'elite', xpMultiplier: 3.0, caloriesPerMinute: 9, baseXP: 0, description: 'Static horizontal prone lever.', instructions: [], questType: null },
  { id: 'hc_human_flag', name: 'Human Flag', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['core', 'shoulders'], secondaryMuscles: ['back'], difficulty: 'elite', xpMultiplier: 4.0, caloriesPerMinute: 10, baseXP: 0, description: 'Lateral static hold.', instructions: [], questType: null },
  { id: 'hc_straddle_planche', name: 'Straddle Planche', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['shoulders', 'core'], secondaryMuscles: ['chest', 'triceps'], difficulty: 'elite', xpMultiplier: 4.0, caloriesPerMinute: 11, baseXP: 0, description: 'Straight arm static horizontal hold.', instructions: [], questType: null },
  { id: 'hc_full_planche', name: 'Full Planche', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['shoulders', 'core', 'chest'], secondaryMuscles: ['triceps', 'glutes'], difficulty: 'elite', xpMultiplier: 5.0, caloriesPerMinute: 12, baseXP: 0, description: 'The ultimate straight arm hold.', instructions: [], questType: null },
  { id: 'hc_one_arm_pullup', name: 'One Arm Pull-Up', category: 'home_calisthenics', equipment: 'pull-up-bar', isHomeWorkout: true, primaryMuscles: ['back', 'biceps'], secondaryMuscles: ['core'], difficulty: 'elite', xpMultiplier: 5.0, caloriesPerMinute: 12, baseXP: 0, description: 'Unilateral vertical pulling mastery.', instructions: [], questType: null },
  { id: 'hc_one_arm_pushup', name: 'One Arm Push-Up', category: 'home_calisthenics', equipment: 'bodyweight', isHomeWorkout: true, primaryMuscles: ['chest', 'triceps', 'core'], secondaryMuscles: ['shoulders'], difficulty: 'elite', xpMultiplier: 3.5, caloriesPerMinute: 10, baseXP: 0, description: 'Unilateral pressing mastery.', instructions: [], questType: 'pushups' },

  // ================= GYM WORKOUTS =================
  { id: 'gw_bench_press', name: 'Bench Press', category: 'gym_workouts', equipment: 'barbell', isHomeWorkout: false, primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Heavy barbell press.', instructions: [], questType: null },
  { id: 'gw_deadlift', name: 'Deadlift', category: 'gym_workouts', equipment: 'barbell', isHomeWorkout: false, primaryMuscles: ['back', 'hamstrings', 'glutes'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 9, baseXP: 0, description: 'Posterior chain pull.', instructions: [], questType: null },
  { id: 'gw_leg_press', name: 'Leg Press', category: 'gym_workouts', equipment: 'machine', isHomeWorkout: false, primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 7, baseXP: 0, description: 'Machine lower body push.', instructions: [], questType: null },
  { id: 'gw_cable_flyes', name: 'Cable Flyes', category: 'gym_workouts', equipment: 'cable', isHomeWorkout: false, primaryMuscles: ['chest'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 6, baseXP: 0, description: 'Constant tension chest isolation.', instructions: [], questType: null },
  { id: 'gw_lat_pulldown', name: 'Lat Pulldown', category: 'gym_workouts', equipment: 'machine', isHomeWorkout: false, primaryMuscles: ['back'], secondaryMuscles: ['biceps'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 6, baseXP: 0, description: 'Vertical machine pull.', instructions: [], questType: null },
  { id: 'gw_dumbbell_row', name: 'Dumbbell Row', category: 'gym_workouts', equipment: 'dumbbell', isHomeWorkout: false, primaryMuscles: ['back'], secondaryMuscles: ['biceps'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Unilateral horizontal pull.', instructions: [], questType: null },

  // ================= SPORTS & ACTIVITIES =================
  { id: 'sa_running', name: 'Running', category: 'sports_activities', equipment: 'none', isHomeWorkout: true, primaryMuscles: ['cardio'], secondaryMuscles: ['quadriceps', 'calves'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 11, baseXP: 0, description: 'Outdoor or treadmill running.', instructions: [], questType: 'running' },
  { id: 'sa_cycling', name: 'Cycling', category: 'sports_activities', equipment: 'machine', isHomeWorkout: false, primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 9, baseXP: 0, description: 'Biking.', instructions: [], questType: null },
  { id: 'sa_swimming', name: 'Swimming', category: 'sports_activities', equipment: 'none', isHomeWorkout: false, primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: ['back', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 10, baseXP: 0, description: 'Pool laps.', instructions: [], questType: null },
  { id: 'sa_yoga', name: 'Yoga Session', category: 'sports_activities', equipment: 'none', isHomeWorkout: true, primaryMuscles: ['core', 'full-body'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Flexibility and balance.', instructions: [], questType: null },
  { id: 'sa_martial_arts', name: 'Martial Arts', category: 'sports_activities', equipment: 'none', isHomeWorkout: false, primaryMuscles: ['full-body', 'cardio', 'core'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Combat sports training.', instructions: [], questType: null }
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
`;

fs.writeFileSync(targetFile, newContent);
console.log('Successfully generated new exerciseData.ts');

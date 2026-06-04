const fs = require('fs');
const path = require('path');

const EXERCISES = [
  // 1. BODYWEIGHT (10)
  { id: 'bw_pushups', name: 'Push Ups', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders', 'core'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Classic upper body exercise.', instructions: [], questType: 'pushups' },
  { id: 'bw_squats', name: 'Squats', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 9, baseXP: 0, description: 'Fundamental lower body movement.', instructions: [], questType: 'squats' },
  { id: 'bw_lunges', name: 'Lunges', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Unilateral leg strength.', instructions: [], questType: null },
  { id: 'bw_burpees', name: 'Burpees', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Full body explosive movement.', instructions: [], questType: null },
  { id: 'bw_plank', name: 'Plank', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Static core hold.', instructions: [], questType: null },
  { id: 'bw_mountain_climbers', name: 'Mountain Climbers', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['core', 'cardio'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 10, baseXP: 0, description: 'Dynamic core and cardio.', instructions: [], questType: null },
  { id: 'bw_jumping_jacks', name: 'Jumping Jacks', category: 'bodyweight', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Full body warmup cardio.', instructions: [], questType: null },
  { id: 'bw_pullups', name: 'Pull Ups', category: 'bodyweight', equipment: 'pull-up-bar', primaryMuscles: ['back', 'biceps'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.0, caloriesPerMinute: 9, baseXP: 0, description: 'Upper body pulling strength.', instructions: [], questType: null },
  { id: 'bw_dips', name: 'Dips', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['triceps', 'chest'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Upper body pressing strength.', instructions: [], questType: null },
  { id: 'bw_pike_pushups', name: 'Pike Push Ups', category: 'bodyweight', equipment: 'bodyweight', primaryMuscles: ['shoulders', 'triceps'], secondaryMuscles: ['chest'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 8, baseXP: 0, description: 'Shoulder focused push up variation.', instructions: [], questType: 'pushups' },

  // 2. STRENGTH TRAINING (10)
  { id: 'st_bench_press', name: 'Bench Press', category: 'strength', equipment: 'barbell', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Barbell chest press.', instructions: [], questType: null },
  { id: 'st_deadlift', name: 'Deadlift', category: 'strength', equipment: 'barbell', primaryMuscles: ['back', 'hamstrings', 'glutes'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Heavy posterior chain pull.', instructions: [], questType: null },
  { id: 'st_squat', name: 'Barbell Squat', category: 'strength', equipment: 'barbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core', 'back'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Heavy lower body push.', instructions: [], questType: null },
  { id: 'st_ohp', name: 'Overhead Press', category: 'strength', equipment: 'barbell', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps', 'core'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Standing barbell shoulder press.', instructions: [], questType: null },
  { id: 'st_barbell_row', name: 'Barbell Row', category: 'strength', equipment: 'barbell', primaryMuscles: ['back'], secondaryMuscles: ['biceps', 'core'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Bent over heavy row.', instructions: [], questType: null },
  { id: 'st_rdl', name: 'Romanian Deadlift', category: 'strength', equipment: 'barbell', primaryMuscles: ['hamstrings', 'glutes'], secondaryMuscles: ['back'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Hamstring focused hinge.', instructions: [], questType: null },
  { id: 'st_front_squat', name: 'Front Squat', category: 'strength', equipment: 'barbell', primaryMuscles: ['quadriceps', 'core'], secondaryMuscles: ['glutes'], difficulty: 'advanced', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Anterior chain loaded squat.', instructions: [], questType: null },
  { id: 'st_incline_bench', name: 'Incline Bench Press', category: 'strength', equipment: 'barbell', primaryMuscles: ['chest', 'shoulders'], secondaryMuscles: ['triceps'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Upper chest focused press.', instructions: [], questType: null },
  { id: 'st_hip_thrust', name: 'Barbell Hip Thrust', category: 'strength', equipment: 'barbell', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Glute isolation strength movement.', instructions: [], questType: null },
  { id: 'st_sumo_deadlift', name: 'Sumo Deadlift', category: 'strength', equipment: 'barbell', primaryMuscles: ['glutes', 'quadriceps'], secondaryMuscles: ['back'], difficulty: 'advanced', xpMultiplier: 1.2, caloriesPerMinute: 8, baseXP: 0, description: 'Wide stance deadlift variation.', instructions: [], questType: null },

  // 3. DUMBBELL WORKOUTS (10)
  { id: 'db_press', name: 'Dumbbell Press', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Dumbbell chest press.', instructions: [], questType: null },
  { id: 'db_goblet_squat', name: 'Goblet Squat', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['core'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Front loaded dumbbell squat.', instructions: [], questType: null },
  { id: 'db_bicep_curl', name: 'Bicep Curl', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Isolation arm exercise.', instructions: [], questType: null },
  { id: 'db_lateral_raise', name: 'Lateral Raise', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['shoulders'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Side shoulder isolation.', instructions: [], questType: null },
  { id: 'db_tricep_ext', name: 'Tricep Extension', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['triceps'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Overhead arm extension.', instructions: [], questType: null },
  { id: 'db_lunges', name: 'Dumbbell Lunges', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 7, baseXP: 0, description: 'Weighted unilateral leg strength.', instructions: [], questType: null },
  { id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Overhead press with dumbbells.', instructions: [], questType: null },
  { id: 'db_flyes', name: 'Dumbbell Flyes', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders'], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 5, baseXP: 0, description: 'Chest isolation movement.', instructions: [], questType: null },
  { id: 'db_rdl', name: 'Dumbbell RDL', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['hamstrings', 'glutes'], secondaryMuscles: ['back'], difficulty: 'intermediate', xpMultiplier: 1.2, caloriesPerMinute: 6, baseXP: 0, description: 'Hamstring hinge with dumbbells.', instructions: [], questType: null },
  { id: 'db_hammer_curl', name: 'Hammer Curls', category: 'dumbbell', equipment: 'dumbbell', primaryMuscles: ['biceps', 'forearms'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.2, caloriesPerMinute: 4, baseXP: 0, description: 'Neutral grip bicep curl.', instructions: [], questType: null },

  // 4. CARDIO (10)
  { id: 'ca_walking', name: 'Walking', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 5, baseXP: 0, description: 'Low intensity steady state.', instructions: [], questType: null },
  { id: 'ca_running', name: 'Running', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio'], secondaryMuscles: ['quadriceps', 'calves'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 11, baseXP: 0, description: 'High intensity steady state.', instructions: [], questType: 'running' },
  { id: 'ca_cycling', name: 'Cycling', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 9, baseXP: 0, description: 'Low impact leg cardio.', instructions: [], questType: null },
  { id: 'ca_rowing', name: 'Rowing', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'back'], secondaryMuscles: ['full-body'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 10, baseXP: 0, description: 'Full body cardio machine.', instructions: [], questType: null },
  { id: 'ca_stair_climber', name: 'Stair Climber', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'glutes', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 10, baseXP: 0, description: 'Steep incline cardio.', instructions: [], questType: null },
  { id: 'ca_jump_rope', name: 'Jump Rope', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 12, baseXP: 0, description: 'Explosive bounding cardio.', instructions: [], questType: null },
  { id: 'ca_elliptical', name: 'Elliptical', category: 'cardio', equipment: 'machine', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['glutes'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 8, baseXP: 0, description: 'Low impact full body cardio.', instructions: [], questType: null },
  { id: 'ca_boxing', name: 'Boxing / Heavy Bag', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio', 'shoulders', 'core'], secondaryMuscles: ['back'], difficulty: 'intermediate', xpMultiplier: 1.1, caloriesPerMinute: 12, baseXP: 0, description: 'High intensity striking cardio.', instructions: [], questType: null },
  { id: 'ca_aerobics', name: 'Aerobics', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio', 'full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 8, baseXP: 0, description: 'Guided rhythmic cardio.', instructions: [], questType: null },
  { id: 'ca_dancing', name: 'Dancing', category: 'cardio', equipment: 'none', primaryMuscles: ['cardio', 'full-body'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.1, caloriesPerMinute: 7, baseXP: 0, description: 'Fun full body movement.', instructions: [], questType: null },

  // 5. HIIT (10)
  { id: 'hi_tabata', name: 'Tabata', category: 'hiit', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 14, baseXP: 0, description: '20s on, 10s off intervals.', instructions: [], questType: null },
  { id: 'hi_sprints', name: 'Sprint Intervals', category: 'hiit', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'glutes'], secondaryMuscles: ['calves'], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 15, baseXP: 0, description: 'Max effort sprint bursts.', instructions: [], questType: 'running' },
  { id: 'hi_burpee_circuit', name: 'Burpee Circuits', category: 'hiit', equipment: 'bodyweight', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 13, baseXP: 0, description: 'Continuous burpee intervals.', instructions: [], questType: null },
  { id: 'hi_emom', name: 'EMOM Workouts', category: 'hiit', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Every minute on the minute work.', instructions: [], questType: null },
  { id: 'hi_kettlebell_swings', name: 'Kettlebell Swings', category: 'hiit', equipment: 'kettlebell', primaryMuscles: ['glutes', 'hamstrings', 'cardio'], secondaryMuscles: ['core', 'back'], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 14, baseXP: 0, description: 'Explosive hip hinge interval.', instructions: [], questType: null },
  { id: 'hi_box_jumps', name: 'Box Jumps', category: 'hiit', equipment: 'none', primaryMuscles: ['quadriceps', 'calves', 'cardio'], secondaryMuscles: ['glutes'], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Plyometric box bounding.', instructions: [], questType: null },
  { id: 'hi_battle_ropes', name: 'Battle Ropes', category: 'hiit', equipment: 'machine', primaryMuscles: ['shoulders', 'core', 'cardio'], secondaryMuscles: ['back'], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 13, baseXP: 0, description: 'Upper body endurance intervals.', instructions: [], questType: null },
  { id: 'hi_sled_push', name: 'Sled Push', category: 'hiit', equipment: 'machine', primaryMuscles: ['quadriceps', 'glutes', 'cardio'], secondaryMuscles: ['core'], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 15, baseXP: 0, description: 'Heavy loaded sprint intervals.', instructions: [], questType: null },
  { id: 'hi_assault_bike', name: 'Assault Bike', category: 'hiit', equipment: 'machine', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.5, caloriesPerMinute: 16, baseXP: 0, description: 'Max effort air bike sprints.', instructions: [], questType: null },
  { id: 'hi_mountain_climber_intervals', name: 'Mountain Climber HIIT', category: 'hiit', equipment: 'bodyweight', primaryMuscles: ['core', 'cardio'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.5, caloriesPerMinute: 12, baseXP: 0, description: 'Fast paced core intervals.', instructions: [], questType: null },

  // 6. CORE (10)
  { id: 'co_crunches', name: 'Crunches', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Basic abdominal flexion.', instructions: [], questType: null },
  { id: 'co_leg_raises', name: 'Leg Raises', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Lower abdominal focus.', instructions: [], questType: null },
  { id: 'co_russian_twists', name: 'Russian Twists', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Rotational core work.', instructions: [], questType: null },
  { id: 'co_plank_vars', name: 'Plank Variations', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Side planks, up-downs, etc.', instructions: [], questType: null },
  { id: 'co_bicycle', name: 'Bicycle Crunches', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Cross-body abdominal flexion.', instructions: [], questType: null },
  { id: 'co_dead_bugs', name: 'Dead Bugs', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Anti-extension core control.', instructions: [], questType: null },
  { id: 'co_v_ups', name: 'V-Ups', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.0, caloriesPerMinute: 7, baseXP: 0, description: 'Simultaneous upper/lower crunch.', instructions: [], questType: null },
  { id: 'co_flutter_kicks', name: 'Flutter Kicks', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: ['quadriceps'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Continuous lower ab engagement.', instructions: [], questType: null },
  { id: 'co_hollow_hold', name: 'Hollow Body Hold', category: 'core', equipment: 'bodyweight', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Gymnastic static core strength.', instructions: [], questType: null },
  { id: 'co_cable_crunch', name: 'Cable Crunch', category: 'core', equipment: 'cable', primaryMuscles: ['core'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 6, baseXP: 0, description: 'Weighted abdominal flexion.', instructions: [], questType: null },

  // 7. FLEXIBILITY & MOBILITY (10)
  { id: 'fl_stretching', name: 'Stretching', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 3, baseXP: 0, description: 'Static and dynamic stretches.', instructions: [], questType: null },
  { id: 'fl_yoga', name: 'Yoga', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body', 'core'], secondaryMuscles: ['shoulders', 'glutes'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Flows and static holds.', instructions: [], questType: null },
  { id: 'fl_mobility', name: 'Mobility Drills', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Joint mobility work.', instructions: [], questType: null },
  { id: 'fl_pilates', name: 'Pilates', category: 'flexibility', equipment: 'none', primaryMuscles: ['core', 'full-body'], secondaryMuscles: [], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 5, baseXP: 0, description: 'Controlled movement and breathing.', instructions: [], questType: null },
  { id: 'fl_foam_rolling', name: 'Foam Rolling', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 2, baseXP: 0, description: 'Self-myofascial release.', instructions: [], questType: null },
  { id: 'fl_tai_chi', name: 'Tai Chi', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: ['core'], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 3, baseXP: 0, description: 'Slow, graceful movement.', instructions: [], questType: null },
  { id: 'fl_active_recovery', name: 'Active Recovery', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Light movement to promote blood flow.', instructions: [], questType: null },
  { id: 'fl_pigeon_pose', name: 'Pigeon Pose', category: 'flexibility', equipment: 'none', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], difficulty: 'intermediate', xpMultiplier: 1.0, caloriesPerMinute: 2, baseXP: 0, description: 'Deep hip opening stretch.', instructions: [], questType: null },
  { id: 'fl_cat_cow', name: 'Cat Cow', category: 'flexibility', equipment: 'none', primaryMuscles: ['back', 'core'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 2, baseXP: 0, description: 'Spinal mobility flow.', instructions: [], questType: null },
  { id: 'fl_dynamic_stretching', name: 'Dynamic Stretching', category: 'flexibility', equipment: 'none', primaryMuscles: ['full-body'], secondaryMuscles: [], difficulty: 'beginner', xpMultiplier: 1.0, caloriesPerMinute: 4, baseXP: 0, description: 'Movement-based warmup.', instructions: [], questType: null },

  // 8. SPORTS & ACTIVITIES (10)
  { id: 'sp_swimming', name: 'Swimming', category: 'sports', equipment: 'none', primaryMuscles: ['full-body', 'cardio'], secondaryMuscles: ['back', 'shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 11, baseXP: 0, description: 'Full body aquatic cardio.', instructions: [], questType: null },
  { id: 'sp_football', name: 'Football', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['glutes'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 12, baseXP: 0, description: 'Soccer/Football match.', instructions: [], questType: null },
  { id: 'sp_basketball', name: 'Basketball', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 12, baseXP: 0, description: 'Court basketball.', instructions: [], questType: null },
  { id: 'sp_tennis', name: 'Tennis', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'shoulders'], secondaryMuscles: ['core', 'quadriceps'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 11, baseXP: 0, description: 'Racquet sport.', instructions: [], questType: null },
  { id: 'sp_badminton', name: 'Badminton', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'calves'], secondaryMuscles: ['shoulders'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 9, baseXP: 0, description: 'Racquet sport.', instructions: [], questType: null },
  { id: 'sp_hiking', name: 'Hiking', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'glutes'], secondaryMuscles: ['calves'], difficulty: 'beginner', xpMultiplier: 1.3, caloriesPerMinute: 8, baseXP: 0, description: 'Outdoor trail walking.', instructions: [], questType: null },
  { id: 'sp_martial_arts', name: 'Martial Arts', category: 'sports', equipment: 'none', primaryMuscles: ['full-body', 'cardio', 'core'], secondaryMuscles: [], difficulty: 'advanced', xpMultiplier: 1.3, caloriesPerMinute: 13, baseXP: 0, description: 'Combat sports training.', instructions: [], questType: null },
  { id: 'sp_rock_climbing', name: 'Rock Climbing', category: 'sports', equipment: 'none', primaryMuscles: ['back', 'forearms', 'core'], secondaryMuscles: ['full-body'], difficulty: 'advanced', xpMultiplier: 1.3, caloriesPerMinute: 11, baseXP: 0, description: 'Ascending vertical surfaces.', instructions: [], questType: null },
  { id: 'sp_volleyball', name: 'Volleyball', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps', 'shoulders'], secondaryMuscles: ['calves'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 10, baseXP: 0, description: 'Court or beach volleyball.', instructions: [], questType: null },
  { id: 'sp_cycling_outdoor', name: 'Outdoor Cycling', category: 'sports', equipment: 'none', primaryMuscles: ['cardio', 'quadriceps'], secondaryMuscles: ['calves'], difficulty: 'intermediate', xpMultiplier: 1.3, caloriesPerMinute: 10, baseXP: 0, description: 'Road or mountain biking.', instructions: [], questType: null },
];

const FE_FILE = path.join(__dirname, 'src', 'app', 'data', 'exerciseData.ts');
const BE_FILE = path.join(__dirname, 'supabase', 'functions', 'make-server-fa0e873c', 'exercise_db.ts');

// 1. Update the frontend file (just replace EXERCISES block)
let feContent = fs.readFileSync(FE_FILE, 'utf8');

// Find where EXERCISES is declared
const startMarker = 'export const EXERCISES: Exercise[] = [';
const endMarker = '];';

const startIndex = feContent.indexOf(startMarker);
const endIndex = feContent.indexOf(endMarker, startIndex) + endMarker.length;

if (startIndex !== -1 && endIndex !== -1) {
  let newExercisesStr = 'export const EXERCISES: Exercise[] = ' + JSON.stringify(EXERCISES, null, 2) + ';';
  // Note: JSON.stringify removes single quotes and makes formatting a bit rigid, but works perfectly fine for TS.
  feContent = feContent.slice(0, startIndex) + newExercisesStr + feContent.slice(endIndex);
  fs.writeFileSync(FE_FILE, feContent, 'utf8');
}

// 2. Update the backend file
const beContent = 'export const EXERCISES = ' + JSON.stringify(
  EXERCISES.map(e => ({
    id: e.id,
    category: e.category,
    xpMultiplier: e.xpMultiplier,
    caloriesPerMinute: e.caloriesPerMinute
  })), null, 2
) + ';';

fs.writeFileSync(BE_FILE, beContent, 'utf8');

console.log('Successfully expanded databases!');

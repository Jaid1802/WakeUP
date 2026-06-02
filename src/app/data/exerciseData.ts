// Exercise database inspired by workout.cool
// Organized by equipment type and muscle group

export type Equipment = 'bodyweight' | 'dumbbell' | 'barbell' | 'kettlebell' | 'band' | 'plate' | 'pull-up-bar' | 'bench' | 'machine' | 'cable';
export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quadriceps' | 'hamstrings' | 'glutes' | 'calves' | 'core' | 'forearms' | 'full-body' | 'cardio';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'plyometric';
export type QuestType = 'pushups' | 'squats' | 'running' | null;

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  equipment: Equipment;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  difficulty: Difficulty;
  baseXP: number;
  description: string;
  instructions: string[];
  questType: QuestType;
}

// Equipment metadata for UI display
export const EQUIPMENT_INFO: Record<Equipment, { label: string; emoji: string }> = {
  'bodyweight': { label: 'Bodyweight', emoji: '🏋️' },
  'dumbbell': { label: 'Dumbbell', emoji: '🏋️‍♂️' },
  'barbell': { label: 'Barbell', emoji: '🪨' },
  'kettlebell': { label: 'Kettlebell', emoji: '🔔' },
  'band': { label: 'Band', emoji: '🔗' },
  'plate': { label: 'Plate', emoji: '⚖️' },
  'pull-up-bar': { label: 'Pull-up Bar', emoji: '🔩' },
  'bench': { label: 'Bench', emoji: '🪑' },
  'machine': { label: 'Machine', emoji: '⚙️' },
  'cable': { label: 'Cable', emoji: '🔌' },
};

// Muscle group metadata for UI display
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

export const EXERCISES: Exercise[] = [
  // ═══════════════════════════════════════════
  // CHEST EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'pushups',
    name: 'Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders', 'core'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Classic bodyweight chest exercise targeting the pecs, triceps, and anterior deltoids.',
    instructions: ['Start in plank position with hands shoulder-width apart', 'Lower your body until chest nearly touches the floor', 'Push back up to starting position', 'Keep core tight throughout'],
    questType: 'pushups',
  },
  {
    id: 'diamond-pushups',
    name: 'Diamond Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['triceps', 'chest'],
    secondaryMuscles: ['shoulders', 'core'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Narrow-grip push-up variation that heavily targets the triceps.',
    instructions: ['Place hands together under your chest forming a diamond shape', 'Lower chest to your hands', 'Push back up explosively', 'Keep elbows close to body'],
    questType: 'pushups',
  },
  {
    id: 'wide-pushups',
    name: 'Wide Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Wide-grip push-up that emphasizes the outer chest muscles.',
    instructions: ['Place hands wider than shoulder-width apart', 'Lower body keeping elbows at 45 degrees', 'Push back up to starting position', 'Focus on squeezing chest at the top'],
    questType: 'pushups',
  },
  {
    id: 'decline-pushups',
    name: 'Decline Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['chest', 'shoulders'],
    secondaryMuscles: ['triceps', 'core'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Elevated feet push-up targeting the upper chest and front shoulders.',
    instructions: ['Place feet on an elevated surface', 'Hands on the floor shoulder-width apart', 'Lower chest towards the floor', 'Push back up maintaining body alignment'],
    questType: 'pushups',
  },
  {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Fundamental compound pressing movement for building chest mass and strength.',
    instructions: ['Lie on bench, grip barbell slightly wider than shoulder-width', 'Unrack and lower bar to mid-chest', 'Press bar up to lockout', 'Keep feet flat, back slightly arched'],
    questType: null,
  },
  {
    id: 'dumbbell-bench-press',
    name: 'Dumbbell Bench Press',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Dumbbell variation of the bench press allowing greater range of motion.',
    instructions: ['Lie on bench holding dumbbells at chest level', 'Press dumbbells up and slightly inward', 'Lower slowly to chest level', 'Keep wrists straight and core engaged'],
    questType: null,
  },
  {
    id: 'dumbbell-flyes',
    name: 'Dumbbell Flyes',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Isolation exercise for the chest with a wide arc motion.',
    instructions: ['Lie on bench holding dumbbells above chest with slight bend in elbows', 'Lower arms out to sides in a wide arc', 'Feel the stretch in your chest', 'Bring dumbbells back together squeezing chest'],
    questType: null,
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['chest', 'shoulders'],
    secondaryMuscles: ['triceps'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Incline press targeting the upper chest and front deltoids.',
    instructions: ['Set bench to 30-45 degree incline', 'Press dumbbells from shoulder level to overhead', 'Lower with control', 'Keep shoulder blades retracted'],
    questType: null,
  },
  {
    id: 'band-chest-press',
    name: 'Band Chest Press',
    category: 'strength',
    equipment: 'band',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Resistance band pressing motion for chest activation.',
    instructions: ['Anchor band behind you at chest height', 'Hold handles at chest level', 'Press forward extending arms', 'Return slowly to start position'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // BACK EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'pullups',
    name: 'Pull-ups',
    category: 'strength',
    equipment: 'pull-up-bar',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'forearms', 'core'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Fundamental upper body pulling exercise for back width and strength.',
    instructions: ['Grip bar overhand slightly wider than shoulder-width', 'Hang with arms fully extended', 'Pull yourself up until chin clears the bar', 'Lower with control to full hang'],
    questType: null,
  },
  {
    id: 'chin-ups',
    name: 'Chin-ups',
    category: 'strength',
    equipment: 'pull-up-bar',
    primaryMuscles: ['back', 'biceps'],
    secondaryMuscles: ['forearms', 'core'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Underhand grip pull-up that heavily recruits the biceps along with the back.',
    instructions: ['Grip bar underhand at shoulder-width', 'Hang with arms fully extended', 'Pull up until chin is over the bar', 'Lower slowly to full extension'],
    questType: null,
  },
  {
    id: 'barbell-rows',
    name: 'Barbell Bent-Over Rows',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'forearms', 'core'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Compound pulling exercise for building back thickness.',
    instructions: ['Hinge at hips holding barbell with overhand grip', 'Keep back flat and core braced', 'Pull barbell to lower chest/upper abs', 'Lower with control and repeat'],
    questType: null,
  },
  {
    id: 'dumbbell-rows',
    name: 'Dumbbell Single-Arm Row',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'forearms'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Unilateral back exercise that builds strength and corrects imbalances.',
    instructions: ['Place one hand and knee on bench', 'Hold dumbbell in other hand, arm extended', 'Row dumbbell to hip', 'Lower with control, squeeze shoulder blade at top'],
    questType: null,
  },
  {
    id: 'deadlift',
    name: 'Barbell Deadlift',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['back', 'hamstrings', 'glutes'],
    secondaryMuscles: ['quadriceps', 'forearms', 'core'],
    difficulty: 'advanced',
    baseXP: 5,
    description: 'King of compound lifts, working the entire posterior chain.',
    instructions: ['Stand with feet hip-width, barbell over mid-foot', 'Hinge and grip bar outside knees', 'Drive through heels, extend hips and knees together', 'Stand tall, then reverse the movement'],
    questType: null,
  },
  {
    id: 'band-pull-apart',
    name: 'Band Pull-Apart',
    category: 'strength',
    equipment: 'band',
    primaryMuscles: ['back', 'shoulders'],
    secondaryMuscles: ['forearms'],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Light resistance exercise for rear delts and upper back posture muscles.',
    instructions: ['Hold band in front at shoulder height', 'Pull band apart by squeezing shoulder blades', 'Extend arms out to sides', 'Return slowly to start'],
    questType: null,
  },
  {
    id: 'inverted-rows',
    name: 'Inverted Rows',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Bodyweight horizontal pulling exercise, great for building up to pull-ups.',
    instructions: ['Set bar at waist height, hang underneath', 'Keep body straight like a reverse plank', 'Pull chest to bar squeezing shoulder blades', 'Lower with control to full arm extension'],
    questType: null,
  },
  {
    id: 'kettlebell-swing',
    name: 'Kettlebell Swing',
    category: 'strength',
    equipment: 'kettlebell',
    primaryMuscles: ['glutes', 'hamstrings', 'back'],
    secondaryMuscles: ['shoulders', 'core'],
    difficulty: 'intermediate',
    baseXP: 3.5,
    description: 'Explosive hip-hinge movement for posterior chain power and cardio.',
    instructions: ['Stand with feet shoulder-width apart, kettlebell between feet', 'Hinge at hips, grasp kettlebell with both hands', 'Drive hips forward explosively to swing kettlebell to shoulder height', 'Control the descent and repeat the hip hinge'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // SHOULDER EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'overhead-press',
    name: 'Barbell Overhead Press',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps', 'core'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Compound overhead pressing movement for shoulder mass and strength.',
    instructions: ['Grip barbell at shoulder width, bar at collarbone', 'Press bar overhead to full lockout', 'Lean torso slightly back then forward as bar passes face', 'Lower bar back to collarbone with control'],
    questType: null,
  },
  {
    id: 'dumbbell-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Seated or standing dumbbell press for balanced shoulder development.',
    instructions: ['Hold dumbbells at shoulder height, palms forward', 'Press overhead until arms are fully extended', 'Lower dumbbells back to shoulder level', 'Keep core tight and avoid arching back'],
    questType: null,
  },
  {
    id: 'lateral-raises',
    name: 'Dumbbell Lateral Raises',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Isolation exercise for the side delts, building shoulder width.',
    instructions: ['Stand with dumbbells at sides', 'Raise arms out to sides to shoulder height', 'Keep slight bend in elbows', 'Lower slowly and repeat'],
    questType: null,
  },
  {
    id: 'front-raises',
    name: 'Dumbbell Front Raises',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['chest'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Isolation exercise targeting the front (anterior) deltoid.',
    instructions: ['Stand with dumbbells in front of thighs', 'Raise one or both arms straight forward to shoulder height', 'Keep slight bend in elbows', 'Lower with control'],
    questType: null,
  },
  {
    id: 'face-pulls',
    name: 'Band Face Pulls',
    category: 'strength',
    equipment: 'band',
    primaryMuscles: ['shoulders', 'back'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Rear delt and rotator cuff exercise for shoulder health and posture.',
    instructions: ['Anchor band at face height', 'Pull band towards face, separating hands', 'Squeeze shoulder blades together', 'Return slowly to start'],
    questType: null,
  },
  {
    id: 'arnold-press',
    name: 'Arnold Press',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps'],
    difficulty: 'intermediate',
    baseXP: 3.5,
    description: 'Rotational press that targets all three heads of the deltoid.',
    instructions: ['Hold dumbbells in front of shoulders, palms facing you', 'Press up while rotating palms to face forward', 'Reverse the motion on the way down', 'Control the rotation throughout'],
    questType: null,
  },
  {
    id: 'pike-pushups',
    name: 'Pike Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps', 'chest'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Bodyweight vertical pressing movement that builds shoulder strength.',
    instructions: ['Start in downward dog position with hips high', 'Bend elbows and lower head toward the floor', 'Press back up to starting position', 'Keep hips elevated throughout'],
    questType: 'pushups',
  },

  // ═══════════════════════════════════════════
  // BICEPS EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'barbell-curls',
    name: 'Barbell Curls',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Classic bicep builder using a straight bar for maximum load.',
    instructions: ['Stand holding barbell with underhand grip', 'Curl bar to shoulder level keeping elbows at sides', 'Squeeze biceps at the top', 'Lower with control to full extension'],
    questType: null,
  },
  {
    id: 'dumbbell-curls',
    name: 'Dumbbell Curls',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Unilateral bicep exercise allowing supination for peak contraction.',
    instructions: ['Hold dumbbells at sides with palms forward', 'Curl dumbbells to shoulders', 'Squeeze at the top', 'Lower slowly to starting position'],
    questType: null,
  },
  {
    id: 'hammer-curls',
    name: 'Hammer Curls',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['biceps', 'forearms'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Neutral-grip curl targeting the brachialis and brachioradialis.',
    instructions: ['Hold dumbbells at sides with palms facing each other', 'Curl up keeping neutral grip throughout', 'Squeeze at the top', 'Lower with control'],
    questType: null,
  },
  {
    id: 'concentration-curls',
    name: 'Concentration Curls',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['biceps'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Seated isolation curl that prevents cheating and maximizes contraction.',
    instructions: ['Sit on bench, brace elbow against inner thigh', 'Curl dumbbell toward shoulder', 'Squeeze hard at the top', 'Lower slowly to full extension'],
    questType: null,
  },
  {
    id: 'band-curls',
    name: 'Band Bicep Curls',
    category: 'strength',
    equipment: 'band',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Resistance band curl with progressive tension curve.',
    instructions: ['Stand on band, hold handles with underhand grip', 'Curl handles to shoulder height', 'Squeeze biceps at top', 'Lower with control'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // TRICEPS EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'dips',
    name: 'Dips',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['triceps', 'chest'],
    secondaryMuscles: ['shoulders'],
    difficulty: 'intermediate',
    baseXP: 3.5,
    description: 'Compound bodyweight exercise for triceps and lower chest.',
    instructions: ['Support yourself on parallel bars with arms extended', 'Lower body by bending elbows to 90 degrees', 'Push back up to full lockout', 'Lean slightly forward for more chest, upright for triceps'],
    questType: null,
  },
  {
    id: 'tricep-kickbacks',
    name: 'Tricep Kickbacks',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Isolation exercise that targets the long head of the triceps.',
    instructions: ['Hinge forward, keep upper arm parallel to floor', 'Extend forearm back until arm is straight', 'Squeeze tricep at full extension', 'Return slowly to starting position'],
    questType: null,
  },
  {
    id: 'skull-crushers',
    name: 'Skull Crushers',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Lying tricep extension for building tricep mass.',
    instructions: ['Lie on bench, hold barbell with narrow grip overhead', 'Lower bar by bending elbows toward forehead', 'Keep upper arms stationary', 'Extend arms back to starting position'],
    questType: null,
  },
  {
    id: 'overhead-tricep-extension',
    name: 'Overhead Tricep Extension',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Overhead extension that emphasizes the long head of the triceps.',
    instructions: ['Hold dumbbell overhead with both hands', 'Lower behind head by bending elbows', 'Keep upper arms close to ears', 'Extend back to starting position'],
    questType: null,
  },
  {
    id: 'close-grip-pushups',
    name: 'Close-Grip Push-ups',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'shoulders'],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Push-up variation with hands close together to emphasize triceps.',
    instructions: ['Place hands directly under shoulders or narrower', 'Lower body keeping elbows close to sides', 'Push back up focusing on tricep contraction', 'Maintain tight core throughout'],
    questType: 'pushups',
  },

  // ═══════════════════════════════════════════
  // QUADRICEPS / LEG EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'squats',
    name: 'Bodyweight Squats',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Fundamental lower body movement pattern for legs and glutes.',
    instructions: ['Stand with feet shoulder-width apart', 'Push hips back and bend knees to lower', 'Go as low as mobility allows (ideally parallel or below)', 'Drive through heels to stand back up'],
    questType: 'squats',
  },
  {
    id: 'barbell-squat',
    name: 'Barbell Back Squat',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'back'],
    difficulty: 'intermediate',
    baseXP: 5,
    description: 'The king of leg exercises. Builds total lower body strength and mass.',
    instructions: ['Place barbell on upper traps, feet shoulder-width apart', 'Brace core, push hips back, and squat down', 'Go to at least parallel depth', 'Drive through feet to stand back up'],
    questType: 'squats',
  },
  {
    id: 'front-squat',
    name: 'Barbell Front Squat',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: ['glutes', 'core'],
    difficulty: 'advanced',
    baseXP: 5,
    description: 'Front-loaded squat emphasizing quads and requiring core stability.',
    instructions: ['Rest barbell on front delts in clean grip or cross-arm position', 'Keep elbows high, chest upright', 'Squat to full depth maintaining upright torso', 'Stand back up driving through heels'],
    questType: 'squats',
  },
  {
    id: 'goblet-squat',
    name: 'Goblet Squat',
    category: 'strength',
    equipment: 'kettlebell',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Front-loaded squat that teaches proper squat mechanics.',
    instructions: ['Hold kettlebell at chest with both hands', 'Squat down keeping elbows inside knees', 'Push knees out and keep chest tall', 'Stand back up squeezing glutes at top'],
    questType: 'squats',
  },
  {
    id: 'lunges',
    name: 'Walking Lunges',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Unilateral leg exercise that builds balance and single-leg strength.',
    instructions: ['Step forward into a lunge position', 'Lower back knee toward the ground', 'Front knee stays over ankle', 'Push off front foot and step into next lunge'],
    questType: 'squats',
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'intermediate',
    baseXP: 3.5,
    description: 'Single-leg squat with rear foot elevated for deep stretch and strength.',
    instructions: ['Place rear foot on bench behind you', 'Lower into a lunge until front thigh is parallel', 'Keep torso upright', 'Drive through front heel to stand'],
    questType: 'squats',
  },
  {
    id: 'dumbbell-lunges',
    name: 'Dumbbell Lunges',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Weighted lunge for building lower body strength and stability.',
    instructions: ['Hold dumbbells at sides', 'Step forward into lunge', 'Lower until both knees are at 90 degrees', 'Push back to standing and alternate legs'],
    questType: 'squats',
  },
  {
    id: 'jump-squats',
    name: 'Jump Squats',
    category: 'plyometric',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['calves', 'core'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Explosive squat variation for power and cardiovascular conditioning.',
    instructions: ['Squat down to parallel', 'Explode upward jumping as high as possible', 'Land softly with bent knees', 'Immediately lower into next squat'],
    questType: 'squats',
  },
  {
    id: 'wall-sit',
    name: 'Wall Sit',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: ['glutes', 'core'],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Isometric hold exercise that builds quad endurance.',
    instructions: ['Lean back against wall, slide down to seated position', 'Thighs parallel to floor, knees at 90 degrees', 'Hold this position for the target duration', 'Keep back flat against wall'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // HAMSTRINGS & GLUTES
  // ═══════════════════════════════════════════
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    category: 'strength',
    equipment: 'barbell',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['back', 'core'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Hip-hinge movement that stretches and strengthens the hamstrings.',
    instructions: ['Hold barbell at hip height with overhand grip', 'Push hips back keeping legs nearly straight', 'Lower bar along legs until you feel hamstring stretch', 'Drive hips forward to return to standing'],
    questType: null,
  },
  {
    id: 'dumbbell-rdl',
    name: 'Dumbbell Romanian Deadlift',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['back', 'core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Dumbbell variation of the RDL for hamstring and glute development.',
    instructions: ['Hold dumbbells in front of thighs', 'Hinge at hips pushing them back', 'Lower dumbbells along legs keeping back flat', 'Squeeze glutes to return to standing'],
    questType: null,
  },
  {
    id: 'hip-thrusts',
    name: 'Hip Thrusts',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Primary glute isolation exercise for building maximal glute strength.',
    instructions: ['Sit on floor with upper back against bench', 'Place feet flat, hip-width apart', 'Drive through heels to lift hips to full extension', 'Squeeze glutes hard at the top, lower with control'],
    questType: null,
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Floor-based glute activation exercise, beginner-friendly.',
    instructions: ['Lie on back, knees bent, feet flat on floor', 'Drive through heels to lift hips', 'Squeeze glutes at the top', 'Lower hips back to floor'],
    questType: null,
  },
  {
    id: 'kettlebell-deadlift',
    name: 'Kettlebell Deadlift',
    category: 'strength',
    equipment: 'kettlebell',
    primaryMuscles: ['hamstrings', 'glutes', 'back'],
    secondaryMuscles: ['quadriceps', 'core'],
    difficulty: 'beginner',
    baseXP: 3,
    description: 'Beginner-friendly deadlift variation using a kettlebell.',
    instructions: ['Stand with kettlebell between feet', 'Hinge at hips, grip the handle', 'Drive through heels to stand up', 'Lower with control back to floor'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // CALVES
  // ═══════════════════════════════════════════
  {
    id: 'calf-raises',
    name: 'Standing Calf Raises',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Simple but effective exercise for building calf muscles.',
    instructions: ['Stand on edge of step with heels hanging off', 'Raise up onto toes as high as possible', 'Pause and squeeze at the top', 'Lower heels below the step for full stretch'],
    questType: null,
  },
  {
    id: 'dumbbell-calf-raises',
    name: 'Dumbbell Calf Raises',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Weighted calf raise for increased resistance.',
    instructions: ['Hold dumbbells at sides', 'Rise up onto toes', 'Pause at the top', 'Lower with control'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // CORE EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'plank',
    name: 'Plank',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders'],
    difficulty: 'beginner',
    baseXP: 1,
    description: 'Isometric hold for building core stability and endurance.',
    instructions: ['Start in forearm plank position', 'Keep body in straight line from head to heels', 'Engage core and squeeze glutes', 'Hold for the target duration'],
    questType: null,
  },
  {
    id: 'side-plank',
    name: 'Side Plank',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders'],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Lateral core exercise targeting the obliques.',
    instructions: ['Lie on side, prop up on forearm', 'Lift hips off ground forming a straight line', 'Keep hips stacked and core engaged', 'Hold, then switch sides'],
    questType: null,
  },
  {
    id: 'russian-twists',
    name: 'Russian Twists',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Rotational core exercise targeting the obliques.',
    instructions: ['Sit with knees bent, lean back slightly', 'Lift feet off floor (or keep planted for easier version)', 'Rotate torso side to side', 'Touch floor on each side'],
    questType: null,
  },
  {
    id: 'hanging-leg-raises',
    name: 'Hanging Leg Raises',
    category: 'strength',
    equipment: 'pull-up-bar',
    primaryMuscles: ['core'],
    secondaryMuscles: ['forearms'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Advanced core exercise done from a pull-up bar.',
    instructions: ['Hang from pull-up bar with straight arms', 'Raise legs to parallel or higher', 'Lower with control, avoid swinging', 'Keep core engaged throughout'],
    questType: null,
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['core', 'cardio'],
    secondaryMuscles: ['shoulders', 'quadriceps'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Dynamic full-body exercise combining core work with cardio.',
    instructions: ['Start in push-up position', 'Drive one knee toward chest', 'Quickly switch legs in running motion', 'Keep hips low and core tight'],
    questType: null,
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    category: 'strength',
    equipment: 'bodyweight',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Anti-extension core exercise great for beginners and rehab.',
    instructions: ['Lie on back, arms extended to ceiling, knees at 90 degrees', 'Slowly extend opposite arm and leg toward floor', 'Keep lower back pressed into floor', 'Return to start and alternate sides'],
    questType: null,
  },
  {
    id: 'plate-russian-twist',
    name: 'Plate Russian Twist',
    category: 'strength',
    equipment: 'plate',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders'],
    difficulty: 'intermediate',
    baseXP: 2.5,
    description: 'Weighted rotational core exercise using a weight plate.',
    instructions: ['Sit holding plate at chest, lean back slightly', 'Lift feet off floor', 'Rotate torso and touch plate to each side', 'Keep core engaged throughout'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // FOREARMS
  // ═══════════════════════════════════════════
  {
    id: 'wrist-curls',
    name: 'Wrist Curls',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['forearms'],
    secondaryMuscles: [],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Isolation exercise for forearm flexor strength.',
    instructions: ['Rest forearms on knees, wrists hanging off edge', 'Curl dumbbells up using only wrist movement', 'Lower slowly to full stretch', 'Keep forearms stationary'],
    questType: null,
  },
  {
    id: 'farmers-walk',
    name: "Farmer's Walk",
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['forearms', 'core'],
    secondaryMuscles: ['shoulders', 'back'],
    difficulty: 'beginner',
    baseXP: 2.5,
    description: 'Loaded carry for grip strength, core stability, and conditioning.',
    instructions: ['Hold heavy dumbbells at sides', 'Walk with tall posture and tight core', 'Take controlled steps', 'Maintain grip throughout the walk'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // FULL BODY / COMPOUND
  // ═══════════════════════════════════════════
  {
    id: 'burpees',
    name: 'Burpees',
    category: 'plyometric',
    equipment: 'bodyweight',
    primaryMuscles: ['full-body'],
    secondaryMuscles: ['chest', 'quadriceps', 'core', 'shoulders'],
    difficulty: 'intermediate',
    baseXP: 3.5,
    description: 'Full-body explosive exercise combining a squat, push-up, and jump.',
    instructions: ['Stand, then squat down and place hands on floor', 'Jump feet back to push-up position', 'Perform a push-up', 'Jump feet forward and explode upward with a jump'],
    questType: null,
  },
  {
    id: 'clean-and-press',
    name: 'Kettlebell Clean & Press',
    category: 'strength',
    equipment: 'kettlebell',
    primaryMuscles: ['full-body'],
    secondaryMuscles: ['shoulders', 'back', 'core', 'glutes'],
    difficulty: 'advanced',
    baseXP: 4.5,
    description: 'Power movement combining a kettlebell clean with an overhead press.',
    instructions: ['Swing kettlebell between legs, then clean to rack position', 'Press kettlebell overhead to lockout', 'Lower to rack position', 'Drop back to swing and repeat'],
    questType: null,
  },
  {
    id: 'thrusters',
    name: 'Dumbbell Thrusters',
    category: 'strength',
    equipment: 'dumbbell',
    primaryMuscles: ['full-body'],
    secondaryMuscles: ['quadriceps', 'shoulders', 'core', 'glutes'],
    difficulty: 'intermediate',
    baseXP: 4,
    description: 'Combines a front squat with an overhead press for total body engagement.',
    instructions: ['Hold dumbbells at shoulder height', 'Squat to parallel', 'Drive up explosively and press dumbbells overhead', 'Lower dumbbells back to shoulders as you squat again'],
    questType: null,
  },
  {
    id: 'turkish-getup',
    name: 'Turkish Get-up',
    category: 'strength',
    equipment: 'kettlebell',
    primaryMuscles: ['full-body'],
    secondaryMuscles: ['shoulders', 'core', 'glutes'],
    difficulty: 'advanced',
    baseXP: 4,
    description: 'Complex full-body movement for stability, mobility, and strength.',
    instructions: ['Lie on back holding kettlebell overhead', 'Roll to elbow, then hand, keeping KB locked out', 'Bridge hips, sweep leg through to kneeling', 'Stand up, then reverse all steps'],
    questType: null,
  },

  // ═══════════════════════════════════════════
  // CARDIO EXERCISES
  // ═══════════════════════════════════════════
  {
    id: 'running',
    name: 'Running',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio'],
    secondaryMuscles: ['quadriceps', 'hamstrings', 'calves', 'core'],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Classic cardiovascular exercise for endurance and fat burning.',
    instructions: ['Maintain upright posture with slight forward lean', 'Land midfoot with short strides', 'Breathe rhythmically', 'Start slow and build pace gradually'],
    questType: 'running',
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio'],
    secondaryMuscles: ['shoulders', 'calves'],
    difficulty: 'beginner',
    baseXP: 1.5,
    description: 'Full-body cardio exercise great for warm-ups and conditioning.',
    instructions: ['Start standing with arms at sides', 'Jump and spread legs wide while raising arms overhead', 'Jump back to starting position', 'Maintain a steady rhythm'],
    questType: 'running',
  },
  {
    id: 'high-knees',
    name: 'High Knees',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio', 'core'],
    secondaryMuscles: ['quadriceps', 'calves'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'Running in place with exaggerated knee lifts for cardio and core.',
    instructions: ['Stand with feet hip-width apart', 'Drive one knee up to waist height', 'Quickly alternate legs in running motion', 'Pump arms for momentum'],
    questType: 'running',
  },
  {
    id: 'jump-rope',
    name: 'Jump Rope',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio', 'calves'],
    secondaryMuscles: ['shoulders', 'core', 'forearms'],
    difficulty: 'beginner',
    baseXP: 2,
    description: 'High-intensity cardio exercise improving coordination and endurance.',
    instructions: ['Hold rope handles at hip height', 'Jump with both feet just high enough to clear the rope', 'Use wrists to rotate the rope, not arms', 'Land softly on balls of feet'],
    questType: 'running',
  },
  {
    id: 'box-jumps',
    name: 'Box Jumps',
    category: 'plyometric',
    equipment: 'bodyweight',
    primaryMuscles: ['quadriceps', 'glutes', 'calves'],
    secondaryMuscles: ['core', 'cardio'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Explosive plyometric exercise for lower body power.',
    instructions: ['Stand facing a sturdy box or platform', 'Swing arms and jump onto the box', 'Land softly with both feet', 'Step down and repeat'],
    questType: null,
  },
  {
    id: 'sprints',
    name: 'Sprints',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio', 'quadriceps'],
    secondaryMuscles: ['hamstrings', 'calves', 'core', 'glutes'],
    difficulty: 'intermediate',
    baseXP: 3,
    description: 'Maximum-effort running for anaerobic power and calorie burn.',
    instructions: ['Warm up thoroughly before sprinting', 'Run at maximum effort for 20-40 meters', 'Decelerate gradually', 'Rest and repeat'],
    questType: 'running',
  },
  {
    id: 'battle-ropes',
    name: 'Battle Ropes',
    category: 'cardio',
    equipment: 'bodyweight',
    primaryMuscles: ['cardio', 'shoulders'],
    secondaryMuscles: ['core', 'forearms', 'back'],
    difficulty: 'intermediate',
    baseXP: 2.5,
    description: 'High-intensity upper body cardio using heavy ropes.',
    instructions: ['Hold one rope end in each hand', 'Create alternating waves with arms', 'Keep core braced and knees slightly bent', 'Maintain intensity for the target duration'],
    questType: null,
  },
];

// Helper functions for filtering
export function getExercisesByEquipment(equipment: Equipment): Exercise[] {
  return EXERCISES.filter(ex => ex.equipment === equipment);
}

export function getExercisesByMuscle(muscle: MuscleGroup): Exercise[] {
  return EXERCISES.filter(ex =>
    ex.primaryMuscles.includes(muscle) || ex.secondaryMuscles.includes(muscle)
  );
}

export function getExercisesByDifficulty(difficulty: Difficulty): Exercise[] {
  return EXERCISES.filter(ex => ex.difficulty === difficulty);
}

export function searchExercises(query: string): Exercise[] {
  const q = query.toLowerCase();
  return EXERCISES.filter(ex =>
    ex.name.toLowerCase().includes(q) ||
    ex.description.toLowerCase().includes(q) ||
    ex.primaryMuscles.some(m => m.includes(q)) ||
    ex.equipment.includes(q)
  );
}

export function filterExercises(filters: {
  equipment?: Equipment[];
  muscles?: MuscleGroup[];
  difficulty?: Difficulty[];
  search?: string;
}): Exercise[] {
  let results = [...EXERCISES];

  if (filters.equipment && filters.equipment.length > 0) {
    results = results.filter(ex => filters.equipment!.includes(ex.equipment));
  }

  if (filters.muscles && filters.muscles.length > 0) {
    results = results.filter(ex =>
      filters.muscles!.some(m =>
        ex.primaryMuscles.includes(m) || ex.secondaryMuscles.includes(m)
      )
    );
  }

  if (filters.difficulty && filters.difficulty.length > 0) {
    results = results.filter(ex => filters.difficulty!.includes(ex.difficulty));
  }

  if (filters.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(ex =>
      ex.name.toLowerCase().includes(q) ||
      ex.description.toLowerCase().includes(q)
    );
  }

  return results;
}

// Build base XP lookup map for server-side usage
export function getBaseXPMap(): Record<string, number> {
  const map: Record<string, number> = {};
  EXERCISES.forEach(ex => {
    map[ex.id] = ex.baseXP;
  });
  return map;
}

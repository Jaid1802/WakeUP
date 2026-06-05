import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file1 = path.join(__dirname, 'src/app/data/exerciseData.ts');
const file2 = path.join(__dirname, 'supabase/functions/make-server-fa0e873c/exercise_db.ts');

function mapCategory(exercise) {
  // If it's explicitly cardio
  if (exercise.category === 'cardio' || exercise.category === 'hiit' || exercise.category === 'running' || exercise.category === 'cycling' || exercise.category === 'swimming') {
    return 'velocity_path';
  }
  
  if (exercise.category === 'mobility' || exercise.category === 'stretching' || exercise.category === 'yoga') {
    return 'mobility_arts';
  }
  
  if (exercise.category === 'core_abs') {
    return 'core_nexus';
  }
  
  if (exercise.difficulty === 'elite' || exercise.difficulty === 'advanced') {
    if (exercise.equipment === 'bodyweight' || exercise.equipment === 'none' || exercise.category === 'calisthenics' || exercise.category === 'home_calisthenics') {
      return 'elite_trials';
    }
  }

  const primary = Array.isArray(exercise.primaryMuscles) ? exercise.primaryMuscles : [];
  
  if (primary.includes('chest') || primary.includes('shoulders') || primary.includes('triceps')) {
    return 'warrior_path';
  }
  
  if (primary.includes('back') || primary.includes('biceps')) {
    return 'shadow_path';
  }
  
  if (primary.includes('quadriceps') || primary.includes('hamstrings') || primary.includes('glutes') || primary.includes('calves')) {
    return 'titan_path';
  }
  
  if (primary.includes('core')) {
    return 'core_nexus';
  }
  
  // Fallback
  return 'warrior_path';
}

function processExerciseData() {
  let content = fs.readFileSync(file1, 'utf8');

  // Replace type ExerciseCategory
  content = content.replace(/export type ExerciseCategory =[\s\S]*?;/, 
    "export type ExerciseCategory =\n  | 'warrior_path'\n  | 'titan_path'\n  | 'shadow_path'\n  | 'core_nexus'\n  | 'velocity_path'\n  | 'mobility_arts'\n  | 'elite_trials';");

  // Add progressionPath / regressionPath
  content = content.replace(/instructions: string\[\];/g, "instructions: string[];\n  progressionPath?: string;\n  regressionPath?: string;");

  // Replace CATEGORY_INFO
  content = content.replace(/export const CATEGORY_INFO: Record<ExerciseCategory, { label: string; color: string }> = \{[\s\S]*?\};/,
    `export const CATEGORY_INFO: Record<ExerciseCategory, { label: string; color: string }> = {
  'warrior_path': { label: '⚔️ Warrior Path', color: '#ef4444' },
  'titan_path': { label: '🛡️ Titan Path', color: '#eab308' },
  'shadow_path': { label: '🏹 Shadow Path', color: '#8b5cf6' },
  'core_nexus': { label: '💠 Core Nexus', color: '#22c55e' },
  'velocity_path': { label: '⚡ Velocity Path', color: '#06b6d4' },
  'mobility_arts': { label: '🌊 Mobility Arts', color: '#3b82f6' },
  'elite_trials': { label: '👑 Elite Trials', color: '#f43f5e' },
};`);

  // Extract EXERCISES array and map
  const exercisesMatch = content.match(/export const EXERCISES: Exercise\[\] = (\[[\s\S]*?\]);/);
  if (exercisesMatch) {
    let exercisesRaw = exercisesMatch[1];
    
    // Use regex to replace category values dynamically
    // Wait, regex might be tricky if we need to evaluate logic. Let's just eval the array, modify it, and stringify it back.
    // It's just a JS array.
    
    const exercisesTextToEval = exercisesRaw.replace(/"/g, '"');
    
    // We can't easily eval because of typescript types. Instead, let's use regex replacing line by line.
    // Wait, it's actually valid JSON?
    // Let's check if it's pure JSON. The snippet shows:
    // export const EXERCISES: Exercise[] = [ { "id": "bw_pushups", ... } ]
    // If it's valid JSON, we can parse it!
    try {
      const parsed = JSON.parse(exercisesRaw);
      parsed.forEach(ex => {
        ex.category = mapCategory(ex);
        // By default leave progressionPath and regressionPath undefined to not clutter JSON
      });
      const newJson = JSON.stringify(parsed, null, 2);
      content = content.replace(exercisesRaw, newJson);
    } catch (e) {
      console.log("Could not parse as JSON", e);
    }
  }

  fs.writeFileSync(file1, content);
  console.log("Updated exerciseData.ts");
}

function processExerciseDB() {
  let content = fs.readFileSync(file2, 'utf8');

  const exercisesMatch = content.match(/export const EXERCISES = (\[[\s\S]*?\]);/);
  if (exercisesMatch) {
    let exercisesRaw = exercisesMatch[1];
    
    try {
      const parsed = JSON.parse(exercisesRaw);
      
      // Need to cross-reference with exerciseData to get primaryMuscles for mapCategory
      let mainDataContent = fs.readFileSync(file1, 'utf8');
      const mainMatch = mainDataContent.match(/export const EXERCISES: Exercise\[\] = (\[[\s\S]*?\]);/);
      let mainExercises = [];
      if (mainMatch) {
         mainExercises = JSON.parse(mainMatch[1]);
      }

      parsed.forEach(ex => {
        const fullEx = mainExercises.find(m => m.id === ex.id);
        if (fullEx) {
           ex.category = fullEx.category;
        } else {
           ex.category = 'warrior_path'; // fallback
        }
      });
      const newJson = JSON.stringify(parsed, null, 2);
      content = content.replace(exercisesRaw, newJson);
    } catch (e) {
      console.log("Could not parse as JSON", e);
    }
  }

  fs.writeFileSync(file2, content);
  console.log("Updated exercise_db.ts");
}

processExerciseData();
processExerciseDB();

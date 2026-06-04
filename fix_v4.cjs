const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/data/exerciseData.ts');

let patchContent = fs.readFileSync(path.join(__dirname, 'patch_exercise_data_categories.cjs'), 'utf8');
const patchStart = patchContent.indexOf('const newExercises = `');
const patchEnd = patchContent.indexOf('`;', patchStart);

let str = patchContent.slice(patchStart + 22, patchEnd).trim();
if (str.startsWith(',')) str = str.substring(1).trim();
if (str.endsWith('];')) str = str.substring(0, str.length - 2).trim();

str = '[' + str + ']';

try {
  let json = JSON.parse(str);
  console.log("Successfully parsed extra exercises:", json.length);
  
  // Apply this fix to generate_exerciseData_v4.cjs
  let v4Content = fs.readFileSync(path.join(__dirname, 'generate_exerciseData_v4.cjs'), 'utf8');
  
  // Find where it says "let extraExercisesStr = patchContent.slice("
  const oldCode = `let extraExercisesStr = patchContent.slice(patchStart + 22, patchEnd).trim();
// The string starts with \`,\` so remove it
if (extraExercisesStr.startsWith(',')) {
  extraExercisesStr = extraExercisesStr.substring(1).trim();
}
extraExercisesStr = '[' + extraExercisesStr + ']';
let extraExercises = JSON.parse(extraExercisesStr);`;

  const newCode = `let extraExercisesStr = patchContent.slice(patchStart + 22, patchEnd).trim();
if (extraExercisesStr.startsWith(',')) extraExercisesStr = extraExercisesStr.substring(1).trim();
if (extraExercisesStr.endsWith('];')) extraExercisesStr = extraExercisesStr.substring(0, extraExercisesStr.length - 2).trim();
extraExercisesStr = '[' + extraExercisesStr + ']';
let extraExercises = JSON.parse(extraExercisesStr);`;

  v4Content = v4Content.replace(oldCode, newCode);
  fs.writeFileSync(path.join(__dirname, 'generate_exerciseData_v4.cjs'), v4Content);
  console.log("Fixed generate_exerciseData_v4.cjs");
  
} catch (e) {
  console.error("Failed to parse", e);
  console.log(str);
}

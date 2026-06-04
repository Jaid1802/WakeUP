const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/data/exerciseData.ts');

let content = fs.readFileSync(targetFile, 'utf8');

// Replace literal "\n" with actual newline
content = content.replace(/\\nexport const EXERCISES/g, '\nexport const EXERCISES');
content = content.replace(/\];\\n\\nexport function/g, '];\n\nexport function');

fs.writeFileSync(targetFile, content);
console.log('Fixed syntax error in exerciseData.ts');

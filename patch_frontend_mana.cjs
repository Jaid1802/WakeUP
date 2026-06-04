const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'app', 'components');

const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // We want to replace display strings but NOT variable names like `profile.calories`
  
  content = content.replace(/>Calories</g, '>Mana<');
  content = content.replace(/>Max Calories</g, '>Max Mana<');
  content = content.replace(/Calories Reserves/g, 'Mana Reserves');
  content = content.replace(/Calories Burned Today/g, 'Mana Used Today');
  content = content.replace(/Calories Cost/g, 'Mana Cost');
  content = content.replace(/bonus calories/g, 'bonus mana');
  content = content.replace(/Max Calories per point/g, 'Max Mana per point');
  content = content.replace(/Calories Boost/g, 'Mana Boost');
  content = content.replace(/\+20 Calories/g, '+20 Mana');
  content = content.replace(/-([^}]*) Calories/g, '-$1 Mana');
  content = content.replace(/you need ([^}]*) calories/i, 'you need $1 mana');

  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Done restoring Mana terminology!');

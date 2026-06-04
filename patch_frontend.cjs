const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'app', 'components');

const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace mana with calories (be careful with case)
  let newContent = content
    .replace(/\bmana\b/g, 'calories')
    .replace(/\bMana\b/g, 'Calories')
    .replace(/\bmaxMana\b/g, 'maxCalories')
    .replace(/Max Mana/g, 'Max Calories')
    .replace(/manaBoost/g, 'calorieBoost')
    .replace(/manaCost/g, 'calorieCost')
    .replace(/calculateManaCost/g, 'calculateCalorieCost');

  // Replace Class with Hunter Rank
  newContent = newContent.replace(/>Class</g, '>Hunter Rank<');
  newContent = newContent.replace(/"Class"/g, '"Hunter Rank"');
  newContent = newContent.replace(/> Class</g, '> Hunter Rank<');

  fs.writeFileSync(filePath, newContent, 'utf8');
}
console.log('Done replacing strings safely!');

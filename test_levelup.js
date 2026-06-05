const fs = require('fs');

function getXPRequiredForLevel(level) {
  if (typeof level !== 'number' || isNaN(level)) return 100;
  if (level <= 20) {
    return Math.floor(100 * Math.pow(1.15, level - 1));
  } else {
    return 1000;
  }
}

let profile = { xp: 120, level: 1, statPoints: 0 };
let leveledUp = false;
let levelsGained = [];

while (profile.xp >= getXPRequiredForLevel(profile.level)) {
  profile.xp -= getXPRequiredForLevel(profile.level);
  profile.level += 1;
  profile.statPoints += 3;
  leveledUp = true;
  levelsGained.push(profile.level);
}

console.log(profile);

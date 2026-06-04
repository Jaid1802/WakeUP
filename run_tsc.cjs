const { execSync } = require('child_process');

try {
  console.log('Running tsc...');
  // Force it to use the local typescript install
  const output = execSync('npx tsc --noEmit --jsx react-jsx', { stdio: 'pipe', encoding: 'utf-8' });
  console.log('SUCCESS:', output);
} catch (err) {
  console.log('TSC FAILED:');
  console.log(err.stdout);
  console.log(err.stderr);
}

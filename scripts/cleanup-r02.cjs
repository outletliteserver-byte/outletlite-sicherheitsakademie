const fs = require('fs');

// Read the file
let data = fs.readFileSync('content/questions/r02.json', 'utf8');

// Replace ALL non-ASCII comma-like characters with regular ASCII comma
// This replaces Arabic comma (U+060C), full-width comma (U+3001), and any other variant
data = data.replace(/[,，\u3001\u060C]/g, ',');

// Write back
fs.writeFileSync('content/questions/r02.json', data + '\n');

// Verify
try {
  const parsed = JSON.parse(fs.readFileSync('content/questions/r02.json', 'utf8'));
  console.log('r02.json: VALID, questions:', parsed.length);
} catch(e) {
  console.log('r02.json: STILL INVALID -', e.message);
  // Show the problematic area
  const lines = data.split('\n');
  let pos = 0;
  for (let i = 0; i < lines.length; i++) {
    const start = pos;
    const end = start + lines[i].length;
    if (start <= 700 && 700 <= end) {
      console.log('Line ' + (i+1) + ' (pos ' + start + '-' + end + '):');
      console.log(lines[i]);
      break;
    }
    pos += lines[i].length + 1;
  }
}
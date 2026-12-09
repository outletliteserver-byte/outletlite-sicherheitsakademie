const fs = require('fs');
const data = fs.readFileSync('content/questions/r02.json', 'utf8');

// Fix: replace full-width comma (U+3001) and normalize Arabic options
let fixed = data
  .replace(/、/g, ',')  // replace full-width comma with ASCII comma
  .replace(/\u3001/g, ','); // another full-width comma variant

fs.writeFileSync('content/questions/r02.json', fixed + '\n');
console.log('r02.json fixed');
const fs = require('fs');
const QDIR = 'C:/Users/infoo/Projects/outletlite-sicherheitsakademie/content/questions';
const files = fs.readdirSync(QDIR).filter(f => f.endsWith('.json'));
let total = 0;
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(QDIR + '/' + f, 'utf8'));
  console.log(f + ': ' + data.length + ' questions');
  total += data.length;
}
console.log('Total questions: ' + total);
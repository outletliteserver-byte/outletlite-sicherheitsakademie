const fs = require('fs');
const QDIR = 'C:/Users/infoo/Projects/outletlite-sicherheitsakademie/content/oral';
const files = ['oral-a', 'oral-b', 'oral-c'];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(QDIR + '/' + f + '.json', 'utf8'));
  console.log(f + ': ' + data.length + ' scenarios (first id: ' + data[0].id + ', last id: ' + data[data.length-1].id + ')');
}
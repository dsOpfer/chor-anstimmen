// Kopiert die Web-App (../index.html) in die Android-App, damit sie ohne Internet läuft.
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'web.generated.ts'),
  '// Automatisch erzeugt von embed.js – nicht von Hand ändern.\nexport default ' + JSON.stringify(html) + ';\n');
console.log('index.html eingebettet (' + html.length + ' Zeichen)');

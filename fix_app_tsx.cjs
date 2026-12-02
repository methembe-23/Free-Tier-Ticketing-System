const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(/\]\.join\("\n  "\);/g, '].join("\\n");');
fs.writeFileSync('src/App.tsx', code);

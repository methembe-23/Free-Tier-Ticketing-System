const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = '].join("';
const idx = code.indexOf(targetStr);
console.log("Found at:", idx);

// I'll just use a regex that matches .join(" \n ") or something.
code = code.replace(/\]\.join\("[\r\n]+[ \t]*"\);/g, '].join("\\n");');

fs.writeFileSync('src/App.tsx', code);

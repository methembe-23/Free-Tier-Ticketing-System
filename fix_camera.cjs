const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace(/Camera, Bell/g, 'Camera');
content = content.replace(/Camera \}/g, 'Camera, Bell }');
fs.writeFileSync('src/App.tsx', content);
console.log("Fixed camera typo");

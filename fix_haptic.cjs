const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Remove navigator.vibrate(200);
content = content.replace(/if \("vibrate" in navigator\) \{\s*navigator\.vibrate\(200\);\s*\}/, '');

// 2. Add to playCheckInSound and playErrorSound wrappers
const errHaptic = `playErrorSound();
                if ("vibrate" in navigator) navigator.vibrate([300, 100, 300]);`;

const successHaptic = `playCheckInSound();
                if ("vibrate" in navigator) navigator.vibrate([100]);`;

content = content.replace(/playErrorSound\(\);/g, errHaptic);
content = content.replace(/playCheckInSound\(\);/g, successHaptic);

fs.writeFileSync('src/App.tsx', content);

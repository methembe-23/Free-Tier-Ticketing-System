const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<div className="space-y-2 md:col-span-2 mt-2 pb-4 border-b border-white\/5">[\s\S]*?<div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-4">/;
code = code.replace(regex, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">');

fs.writeFileSync('src/App.tsx', code);
console.log("Cleaned up duplicated UI");

import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Fix the syntax error from my previous bad replace
content = content.replace(/\(\n\s*<>\n\s*<div className="absolute -top-32 -left-32 w-\[600px\] h-\[600px\] bg-gold-950\/30 rounded-full blur-\[140px\]" \/>\n\s*<div className="absolute -bottom-32 -right-32 w-\[600px\] h-\[600px\] bg-\[\#613619\]\/20 blur-\[150px\]" \/>\n\s*<div className="absolute top-1\/2 left-1\/2 -translate-x-1\/2 -translate-y-1\/2 w-\[900px\] h-\[450px\] bg-gold-700\/5 rounded-full blur-\[120px\]" \/>\n\s*<\/>\n\s*\) : \([\s\S]*?\)\}/,
`<>
  <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-gold-950/30 rounded-full blur-[140px]" />
  <div className="absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-[#613619]/20 blur-[150px]" />
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[450px] bg-gold-700/5 rounded-full blur-[120px]" />
</>`);


fs.writeFileSync('src/App.tsx', content);

import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Update main background to light nude
content = content.replace(
  /bg-gradient-to-br from-\[\#7a5824\] via-\[\#5e4115\] to-\[\#402b0c\] text-stone-100/g,
  'bg-gradient-to-br from-[#f8ece1] via-[#ebd9c8] to-[#dbbfa3] text-stone-900'
);

content = content.replace(/text-stone-400/g, 'text-stone-700 dark:text-stone-400');
content = content.replace(/text-stone-300/g, 'text-stone-800 dark:text-stone-300');
content = content.replace(/text-stone-500/g, 'text-stone-700 dark:text-stone-500');
content = content.replace(/text-stone-50([^0-9]|")/g, 'text-stone-900 dark:text-stone-50$1');
content = content.replace(/text-stone-100/g, 'text-stone-900 dark:text-stone-100');
content = content.replace(/text-slate-400/g, 'text-slate-700 dark:text-slate-400');
content = content.replace(/text-gold-400/g, 'text-gold-700 dark:text-gold-400');
content = content.replace(/text-gold-300/g, 'text-gold-800 dark:text-gold-300');
content = content.replace(/text-metallic/g, 'text-[#5c4326] dark:text-metallic');

// Also backgrounds which were made light
content = content.replace(/"bg-white\/5 border border-white\/10"/g, 'darkMode ? "bg-white/5 border border-white/10" : "bg-stone-50 border border-stone-200"');
content = content.replace(/"bg-stone-900\/40 border-gold-500\/20"/g, 'darkMode ? "bg-stone-900/40 border-gold-500/20" : "bg-stone-100/50 border-gold-600/20"');
content = content.replace(/"bg-white\/5"/g, 'darkMode ? "bg-white/5" : "bg-stone-100/50"');
content = content.replace(/"bg-emerald-950\/10"/g, 'darkMode ? "bg-emerald-950/10" : "bg-emerald-50"');
content = content.replace(/"hover:bg-white\/5"/g, 'darkMode ? "hover:bg-white/5" : "hover:bg-stone-200/50"');
content = content.replace(/"border-white\/5 text-stone-900 dark:text-stone-300"/g, 'darkMode ? "border-white/5 text-stone-300" : "border-stone-300 text-stone-700"');

fs.writeFileSync('src/App.tsx', content);

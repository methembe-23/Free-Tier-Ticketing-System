import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// fix double hover
content = content.replace(/hover:hover:text-gold-800 dark:text-gold-300/g, 'hover:text-gold-800 dark:hover:text-gold-300');

// fix text-gold-100 in form inputs
content = content.replace(/text-gold-100/g, 'text-stone-900 dark:text-gold-100');

// text-gold-450 should be adjusted
content = content.replace(/text-gold-450/g, 'text-gold-700 dark:text-gold-400');

fs.writeFileSync('src/App.tsx', content);

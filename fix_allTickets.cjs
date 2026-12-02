const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// fix join('\n')
code = code.replace(/\.join\('[\r\n]+[ \t]*'\)/g, '.join("\\n")');
code = code.replace(/\.join\("[\r\n]+[ \t]*"\)/g, '.join("\\n")');

fs.writeFileSync('src/App.tsx', code);

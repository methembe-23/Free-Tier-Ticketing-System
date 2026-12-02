const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(/\]\.join\("\n"\)/g, '].join("\\n")');
code = code.replace(/\]\.join\(""\n"  "\)/g, '].join("\\n")'); // wait, the output of sed -n says `].join("` then `");` on next line
fs.writeFileSync('src/App.tsx', code);

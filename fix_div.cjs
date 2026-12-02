const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const regex = /<\/ResponsiveContainer>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div className="p-8 mt-4 flex justify-center/;
content = content.replace(regex, '</ResponsiveContainer>\\n                        </div>\\n                      </div>\\n                      <div className="p-8 mt-4 flex justify-center');

fs.writeFileSync('src/App.tsx', content);
console.log("Fixed extra div");

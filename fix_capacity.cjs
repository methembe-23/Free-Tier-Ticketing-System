const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  'await saveConfig(config);',
  'await saveConfig(config);\n    lastConfigSync = Date.now();'
);

fs.writeFileSync('server.ts', code);
console.log("Fixed capacity save sync issue.");

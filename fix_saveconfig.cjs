const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

serverCode = serverCode.replace(
  'function saveConfig(config: any) {',
  'async function saveConfig(config: any) {'
);

serverCode = serverCode.replace(
  '    promiseWithTimeout(setDoc(configDocRef, config), 3000)',
  '    await promiseWithTimeout(setDoc(configDocRef, config), 3000)'
);

serverCode = serverCode.replace(
  '    saveConfig(config);',
  '    await saveConfig(config);'
);

fs.writeFileSync('server.ts', serverCode);
console.log("saveConfig updated to async.");

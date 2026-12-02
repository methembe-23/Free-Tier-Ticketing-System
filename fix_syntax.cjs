const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');
serverCode = serverCode.replace(
  'if (parsed.maxTickets === 50) parsed.maxTickets = 512;\\n      cachedConfig = parsed;',
  'if (parsed.maxTickets === 50) parsed.maxTickets = 512;\n      cachedConfig = parsed;'
);
fs.writeFileSync('server.ts', serverCode);
console.log("Fixed syntax.");

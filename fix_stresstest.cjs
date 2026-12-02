const fs = require('fs');
let serverCode = fs.readFileSync('server.ts', 'utf8');

serverCode = serverCode.replace(
  'const maxTickets = Math.max(config.maxTickets || 512, Math.floor(testCount * 0.62));',
  'const maxTickets = config.maxTickets || 512;'
);

fs.writeFileSync('server.ts', serverCode);
console.log("Fixed stress test maxTickets.");

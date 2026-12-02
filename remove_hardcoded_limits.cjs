const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

serverCode = serverCode.replace(
  'if (parsed.maxTickets === 50) parsed.maxTickets = 512;\n      cachedConfig = parsed;',
  'cachedConfig = parsed;'
);

serverCode = serverCode.replace(
  'maxTickets: data.maxTickets !== undefined ? (data.maxTickets === 50 ? 512 : data.maxTickets) : 512,',
  'maxTickets: data.maxTickets !== undefined ? data.maxTickets : 512,'
);

fs.writeFileSync('server.ts', serverCode);
console.log("Removed hardcoded limits.");

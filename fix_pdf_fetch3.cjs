const fs = require('fs');
let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// Fix the fetch block
appCode = appCode.replace(
  /if \(ticketsRes\.ok\) adminTickets = await ticketsRes\.json\(\);/g,
  'if (ticketsRes.ok) freshTickets = await ticketsRes.json();'
);

appCode = appCode.replace(
  /if \(statsRes\.ok\) adminStats = await statsRes\.json\(\);/g,
  'if (statsRes.ok) freshStats = await statsRes.json();'
);

fs.writeFileSync('src/App.tsx', appCode);

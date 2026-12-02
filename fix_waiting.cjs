const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

appCode = appCode.replace(
  /{adminTickets\.filter\(t => t\.confirmed && !t\.checkedIn\)\.length} WAITING/g,
  `{Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)} WAITING`
);

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated WAITING string.");

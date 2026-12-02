const fs = require('fs');
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
  /{adminTickets\.filter\(t => t\.confirmed && !t\.checkedIn\)\.length === 0 && \(/g,
  `{Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn) === 0 && (`
);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated uncheckedin 0.");

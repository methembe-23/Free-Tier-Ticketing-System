const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// Replace freshSysStats back to stats outside of PDF export functions.
appCode = appCode.replaceAll('freshSysStats', 'stats');

fs.writeFileSync('src/App.tsx', appCode);
console.log("Reverted");

const fs = require('fs');
let appCode = fs.readFileSync('src/App.tsx', 'utf8');

appCode = appCode.replaceAll('freshTickets', 'adminTickets');
appCode = appCode.replaceAll('freshStats', 'adminStats');

fs.writeFileSync('src/App.tsx', appCode);
console.log("Reverted");

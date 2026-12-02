const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  '<p><strong>No Shows / Waiting:</strong> {Math.max(0, adminStats.total - adminStats.checkedIn)}</p>',
  '<p><strong>No Shows / Waiting:</strong> {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}</p>'
);

fs.writeFileSync('src/App.tsx', code);
console.log("Guest list no shows fixed");

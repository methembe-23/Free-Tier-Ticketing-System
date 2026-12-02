const fs = require('fs');

let appContent = fs.readFileSync('src/App.tsx', 'utf8');

appContent = appContent.replace(
  'const historyTickets = adminTickets\n    .filter(ticket => ticket.checkedIn)',
  'const historyTickets = adminTickets\n    .filter(ticket => ticket.checkedIn && ticket.confirmed)'
);

// We have multiple occurrences of manualSearchStatus. Let's fix them:
appContent = appContent.replaceAll(
  '(manualSearchStatus === \'checked-in\' ? t.checkedIn : !t.checkedIn)',
  '(manualSearchStatus === \'checked-in\' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed))'
);

fs.writeFileSync('src/App.tsx', appContent);
console.log("Fixed App filters");

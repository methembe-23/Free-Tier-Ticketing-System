const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  'const noShowData = adminTickets\n      .filter(t => !t.checkedIn)',
  'const noShowData = adminTickets\n      .filter(t => t.confirmed && !t.checkedIn)'
);

code = code.replace(
  'const noShows = adminTickets.filter(t => !t.checkedIn);',
  'const noShows = adminTickets.filter(t => t.confirmed && !t.checkedIn);'
);

fs.writeFileSync('src/App.tsx', code);
console.log("PDF no shows fixed");

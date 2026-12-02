const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// The waiting badge
code = code.replace(
  '{adminTickets.filter(t => !t.checkedIn).length} WAITING',
  '{adminTickets.filter(t => t.confirmed && !t.checkedIn).length} WAITING'
);

// The table map
code = code.replace(
  '                                    <tbody className="divide-y divide-white/5">\n                                      {adminTickets\n                                        .filter(t => !t.checkedIn)\n                                        .map(t => (',
  '                                    <tbody className="divide-y divide-white/5">\n                                      {adminTickets\n                                        .filter(t => t.confirmed && !t.checkedIn)\n                                        .map(t => ('
);

// The empty state
code = code.replace(
  '{adminTickets.filter(t => !t.checkedIn).length === 0 && (',
  '{adminTickets.filter(t => t.confirmed && !t.checkedIn).length === 0 && ('
);

fs.writeFileSync('src/App.tsx', code);
console.log("Unverified table fixed");

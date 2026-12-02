const fs = require('fs');

// Fix server.ts
let serverContent = fs.readFileSync('server.ts', 'utf8');

// Reject checkins for unconfirmed tickets
const checkInPattern = `    if (!existingTicket) {\n      res.status(404).json({ error: "Ticket not found." });\n      return;\n    }`;
const newCheckInPattern = `    if (!existingTicket) {\n      res.status(404).json({ error: "Ticket not found." });\n      return;\n    }\n\n    if (checkedIn && !existingTicket.confirmed) {\n      res.status(403).json({ error: "UNVERIFIED_TICKET" });\n      return;\n    }`;
serverContent = serverContent.replace(checkInPattern, newCheckInPattern);

// Fix /api/stats
serverContent = serverContent.replace(
  'checkedInCount: tickets.filter(t => t.checkedIn === true).length',
  'checkedInCount: tickets.filter(t => t.checkedIn === true && t.confirmed === true).length'
);

// Fix email verify checking
serverContent = serverContent.replace(
  'const verifiedGuests = tickets.filter(t => t.checkedIn === true);',
  'const verifiedGuests = tickets.filter(t => t.checkedIn === true && t.confirmed === true);'
);

fs.writeFileSync('server.ts', serverContent);

// Fix App.tsx
let appContent = fs.readFileSync('src/App.tsx', 'utf8');

// Fix freshTickets.filter
appContent = appContent.replaceAll(
  'checkedIn: freshTickets.filter(t => t.checkedIn).length',
  'checkedIn: freshTickets.filter(t => t.checkedIn && t.confirmed).length'
);

// Fix .filter(t => t.checkedIn) that counts or lists checked-in guests
// For the chronological timeline
appContent = appContent.replace(
  '.filter(t => t.checkedIn)',
  '.filter(t => t.checkedIn && t.confirmed)'
);

// We should find the map/filters for timeline:
// .filter(t => t.checkedIn)

fs.writeFileSync('src/App.tsx', appContent);
console.log("Fixed checkedIn logic");

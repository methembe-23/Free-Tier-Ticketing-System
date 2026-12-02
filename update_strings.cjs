const fs = require('fs');

// 1. Update src/App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
  /"Event Full: Unfortunately, all available spots have been filled by other users who confirmed their tickets before you\. Please contact the administrator or event organizers to manually allocate a ticket for you\."/g,
  `"Oh no, you just missed it! All spots have been claimed by those who confirmed their tickets a little earlier. We're completely full this time around, but keep an eye out, we hope to catch you at our next event!"`
);
appCode = appCode.replace(
  /"Event Full: Spots are full\. Contact organizer\/administrator to allocate you a ticket\."/g,
  `"Event Full: All spots have been claimed."`
);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx");

// 2. Update server.ts
let serverCode = fs.readFileSync('server.ts', 'utf8');

// Event Full Message
serverCode = serverCode.replace(
  /<p>Unfortunately, all available spots have been filled by other users who confirmed their tickets before you\. Please contact the administrator or event organizers to manually allocate a ticket for you\.<\/p>/g,
  `<p>Oh no, you just missed it! All spots have been claimed by those who confirmed their tickets a little earlier. We're completely full this time around, but keep an eye out, we hope to catch you at our next event!</p>`
);

// Confirmation Screen Title
serverCode = serverCode.replace(
  /<title>Ticket Activated - UNSHAKEN<\/title>/g,
  `<title>Pass Activated! - UNSHAKEN</title>`
);

// Confirmation Screen Heading
serverCode = serverCode.replace(
  /<h1>Ticket Activated<\/h1>/g,
  `<h1>Pass Activated!</h1>`
);

// View Ticket Button
serverCode = serverCode.replace(
  />View Ticket<\/a>/g,
  `>View the Pass</a>`
);

fs.writeFileSync('server.ts', serverCode);
console.log("Updated server.ts");

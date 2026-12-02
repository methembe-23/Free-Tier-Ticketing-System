const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// Fix transfer-ticket
content = content.replace(
  /const allTickets = await loadAllTickets\(\);\n    if \(allTickets\.some[\s\S]*?if \(!existingTicket\) {/m,
  `const allTickets = await loadAllTickets();
    if (allTickets.some(t => t.email.toLowerCase() === trimmedEmail)) {
      res.status(409).json({ error: "The new email address is already registered." });
      return;
    }
    const existingTicket = allTickets.find(t => t.id === ticketId);
    if (!existingTicket) {`
);

fs.writeFileSync('server.ts', content);

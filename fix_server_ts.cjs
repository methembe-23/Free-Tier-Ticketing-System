const fs = require('fs');
let serverContent = fs.readFileSync('server.ts', 'utf8');

const targetStr = `    // if frontend wants to check-in, but it is already check-in, reject`;
const insertStr = `    if (checkedIn && !existingTicket.confirmed) {\n      res.status(403).json({ error: "TICKET NOT VERIFIED: This guest has not confirmed their ticket. Please verify their email first." });\n      return;\n    }\n\n`;

serverContent = serverContent.replace(targetStr, insertStr + targetStr);

fs.writeFileSync('server.ts', serverContent);

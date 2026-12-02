const fs = require('fs');
let serverContent = fs.readFileSync('server.ts', 'utf8');

serverContent = serverContent.replace(
  'res.status(403).json({ error: "UNVERIFIED_TICKET" });',
  'res.status(403).json({ error: "TICKET NOT VERIFIED: This guest has not confirmed their ticket. Please verify their email first." });'
);

fs.writeFileSync('server.ts', serverContent);

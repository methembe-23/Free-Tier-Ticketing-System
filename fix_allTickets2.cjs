const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /const existingTicket = allTickets\.find\(t => t\.id === id\);\n    const allTickets = await loadAllTickets\(\);/m;
const match = content.match(regex);
if (match) {
    let replaced = `const allTickets = await loadAllTickets();
    const existingTicket = allTickets.find(t => t.id === id);`;
    content = content.replace(match[0], replaced);
    fs.writeFileSync('server.ts', content);
}

const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

// Replace the line that loads from Firestore
serverCode = serverCode.replace(
  /maxTickets: data\.maxTickets !== undefined \? data\.maxTickets : 512,/g,
  'maxTickets: data.maxTickets !== undefined ? (data.maxTickets === 50 ? 512 : data.maxTickets) : 512,'
);

fs.writeFileSync('server.ts', serverCode);
console.log("Firestore loader updated.");

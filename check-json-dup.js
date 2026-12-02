import fs from 'fs';
const tickets = JSON.parse(fs.readFileSync('tickets.json', 'utf-8'));
const emails = {};
tickets.forEach(t => {
  if (!emails[t.email]) emails[t.email] = [];
  emails[t.email].push(t.id);
});
let dups = 0;
for (const [e, ids] of Object.entries(emails)) {
  if (ids.length > 1) {
    console.log(`Duplicate: ${e} -> ${ids.join(', ')}`);
    dups++;
  }
}
console.log(`Found ${dups} duplicates in tickets.json`);

const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// The logic for displaying the form checks `stats.remainingCapacity > 0` and deadline. Let's see how it's done.
// Let's just find `stats.remainingCapacity > 0`
code = code.replace(
  '{stats.remainingCapacity > 0 ? "Free Admission Registrations Open" : "Registrations Closed"}',
  '{stats.remainingCapacity > 0 && stats.registrationsOpen !== false ? "Free Admission Registrations Open" : "Registrations Closed"}'
);

code = code.replace(
  '${stats.remainingCapacity > 0 ? \\\'text-gold-500\\\' : \\\'text-red-500\\\'}',
  '${stats.remainingCapacity > 0 && stats.registrationsOpen !== false ? \\\'text-gold-500\\\' : \\\'text-red-500\\\'}'
);

fs.writeFileSync('src/App.tsx', code);
console.log("Updated App.tsx registration checks");

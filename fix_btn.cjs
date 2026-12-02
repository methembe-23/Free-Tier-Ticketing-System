const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  '(stats.remainingCapacity <= 0 || (stats.deadline ? new Date(stats.deadline).getTime() < new Date().getTime() : false))',
  '(stats.remainingCapacity <= 0 || stats.registrationsOpen === false || (stats.deadline ? new Date(stats.deadline).getTime() < new Date().getTime() : false))'
);

code = code.replace(
  '${stats.remainingCapacity > 0 ? \\\'text-gold-500\\\' : \\\'text-red-500\\\'}',
  '${stats.remainingCapacity > 0 && stats.registrationsOpen !== false ? \\\'text-gold-500\\\' : \\\'text-red-500\\\'}'
);

fs.writeFileSync('src/App.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  'const config = loadConfig();\n\n    // Check pre-existence',
  'const config = loadConfig();\n    if (config.registrationsOpen === false) {\n      res.status(403).json({ error: "Registrations are currently closed by the administrator." });\n      return;\n    }\n\n    // Check pre-existence'
);

fs.writeFileSync('server.ts', code);

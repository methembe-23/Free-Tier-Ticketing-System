const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  'programStartTime: "06:00 PM CAT",\\n    systemLogs: [] as any[]',
  'programStartTime: "06:00 PM CAT",\\n    whatsappLink: "",\\n    systemLogs: [] as any[]'
);
fs.writeFileSync('src/App.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Update defaultConfig
code = code.replace(
  'const defaultConfig = { maxTickets: 512, deadline: "2026-09-20T23:59:59Z", doorsOpenTime: "05:00 PM CAT", programStartTime: "06:00 PM CAT", systemLogs: [] };',
  'const defaultConfig = { maxTickets: 512, deadline: "2026-09-20T23:59:59Z", doorsOpenTime: "05:00 PM CAT", programStartTime: "06:00 PM CAT", systemLogs: [], registrationsOpen: true };'
);

// Update cachedConfig in syncConfig
code = code.replace(
  'whatsappLink: data.whatsappLink || ""\n        };',
  'whatsappLink: data.whatsappLink || "",\n          registrationsOpen: data.registrationsOpen !== undefined ? data.registrationsOpen : true\n        };'
);

// Update cachedConfig in initializeConfig
code = code.replace(
  'systemLogs: data.systemLogs || []\n        };',
  'systemLogs: data.systemLogs || [],\n          registrationsOpen: data.registrationsOpen !== undefined ? data.registrationsOpen : true\n        };'
);

// Update /api/stats response
code = code.replace(
  'systemLogs: config.systemLogs || []\n    });',
  'systemLogs: config.systemLogs || [],\n      registrationsOpen: config.registrationsOpen !== undefined ? config.registrationsOpen : true\n    });'
);

// Update /api/capacity handler
code = code.replace(
  'const { passkey, maxTickets, deadline, doorsOpenTime, programStartTime, whatsappLink } = req.body;',
  'const { passkey, maxTickets, deadline, doorsOpenTime, programStartTime, whatsappLink, registrationsOpen } = req.body;'
);

code = code.replace(
  'if (maxTickets !== undefined && maxTickets !== config.maxTickets) {',
  'if (registrationsOpen !== undefined && registrationsOpen !== config.registrationsOpen) {\n      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Registrations ${registrationsOpen ? "opened" : "closed"}`, type: "settings_update" });\n      config.registrationsOpen = registrationsOpen;\n    }\n    if (maxTickets !== undefined && maxTickets !== config.maxTickets) {'
);

code = code.replace(
  'res.json({ success: true, maxTickets: config.maxTickets, deadline: config.deadline, doorsOpenTime: config.doorsOpenTime, programStartTime: config.programStartTime });',
  'res.json({ success: true, maxTickets: config.maxTickets, deadline: config.deadline, doorsOpenTime: config.doorsOpenTime, programStartTime: config.programStartTime, registrationsOpen: config.registrationsOpen });'
);

fs.writeFileSync('server.ts', code);
console.log("Config updated for registrationsOpen.");

const fs = require('fs');
let serverCode = fs.readFileSync('server.ts', 'utf8');

if (!serverCode.includes('function loadAllTickets(): Promise<any[]>')) {
  serverCode = serverCode.replace(
    '  return fallback;\n}',
    '  return fallback;\n}\n\nasync function loadAllTickets(): Promise<any[]> {\n  if (globalTicketsCache.length > 0 && (Date.now() - lastTicketsFetchTime < CACHE_TTL)) {\n     return globalTicketsCache;\n  }\n  if (!loadAllTicketsPromise) {\n    loadAllTicketsPromise = loadAllTicketsInner().finally(() => {\n      loadAllTicketsPromise = null;\n    });\n  }\n  return loadAllTicketsPromise;\n}'
  );
  fs.writeFileSync('server.ts', serverCode);
  console.log("Fixed loadAllTickets.");
} else {
  console.log("Already fixed.");
}

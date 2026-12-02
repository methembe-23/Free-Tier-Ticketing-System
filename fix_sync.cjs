const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const syncCode = `
let lastConfigSync = 0;
async function syncConfig() {
  if (db && Date.now() - lastConfigSync > 15000) {
    lastConfigSync = Date.now();
    try {
      const docSnap = await promiseWithTimeout(getDoc(doc(db, "settings", "event_config")), 2000);
      if (docSnap && docSnap.exists()) {
        const data = docSnap.data();
        cachedConfig = {
          maxTickets: data.maxTickets !== undefined ? data.maxTickets : 512,
          deadline: data.deadline || "2026-09-20T23:59:59Z",
          doorsOpenTime: data.doorsOpenTime || "05:00 PM CAT",
          programStartTime: data.programStartTime || "06:00 PM CAT",
          systemLogs: data.systemLogs || [],
          whatsappLink: data.whatsappLink || ""
        };
      }
    } catch(e) {}
  }
}
`;

code = code.replace(
  'async function initializeConfig() {',
  syncCode + '\nasync function initializeConfig() {'
);

code = code.replace(
  'app.get("/api/stats", async (req, res) => {\n  try {',
  'app.get("/api/stats", async (req, res) => {\n  try {\n    await syncConfig();'
);

code = code.replace(
  'app.post("/api/register", async (req, res) => {\n  try {',
  'app.post("/api/register", async (req, res) => {\n  try {\n    await syncConfig();'
);

code = code.replace(
  'app.post("/api/capacity", async (req, res) => {\n  try {',
  'app.post("/api/capacity", async (req, res) => {\n  try {\n    await syncConfig();'
);

fs.writeFileSync('server.ts', code);
console.log("Injected syncConfig.");

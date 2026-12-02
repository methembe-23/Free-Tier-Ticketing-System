const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

const stressApiStart = serverCode.indexOf('app.post("/api/simulate-stress", async (req, res) => {');
if (stressApiStart !== -1) {
  let oldLine = "    const { count } = req.body;";
  let newLine = "    const { count, passkey } = req.body;\n" +
                "    \n" +
                "    if (passkey !== \"GadziriraTeramira\" && passkey !== process.env.ADMIN_PASSWORD) {\n" +
                "      return res.status(403).json({ error: \"Unauthorized: Invalid passkey.\" });\n" +
                "    }\n";
  serverCode = serverCode.replace(oldLine, newLine);
  fs.writeFileSync('server.ts', serverCode);
  console.log("Updated server.ts for simulate-stress");
}

let appCode = fs.readFileSync('src/App.tsx', 'utf8');
const runStressStart = appCode.indexOf('const runStressSimulation = async () => {');
if (runStressStart !== -1) {
  let oldLine = "        body: JSON.stringify({ count: simulationCount })";
  let newLine = "        body: JSON.stringify({ count: simulationCount, passkey: adminPassword || \"GadziriraTeramira\" })";
  appCode = appCode.replace(oldLine, newLine);
  fs.writeFileSync('src/App.tsx', appCode);
  console.log("Updated App.tsx for simulate-stress");
}

const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Second instance
code = code.replace(
  'drawMetricBox(15, 84, 41, 22, "Total Claims", totalRegistrations.toString(), [79, 70, 229]);\n    drawMetricBox(61, 84, 41, 22, "Verified Claims", totalVerified.toString(), [59, 130, 246]);\n    drawMetricBox(107, 84, 41, 22, "Checked In", totalCheckedIn.toString(), [16, 185, 129]);\n    drawMetricBox(153, 84, 41, 22, "Check-in Rate", attendanceRate + "%", [190, 117, 42]);',
  'const bw = 33.6; const bg = 3;\n    drawMetricBox(15, 84, bw, 22, "Max Cap.", stats.maxTickets.toString(), [100, 116, 139]);\n    drawMetricBox(15 + (bw + bg), 84, bw, 22, "Claims", totalRegistrations.toString(), [79, 70, 229]);\n    drawMetricBox(15 + (bw + bg)*2, 84, bw, 22, "Verified", totalVerified.toString(), [59, 130, 246]);\n    drawMetricBox(15 + (bw + bg)*3, 84, bw, 22, "Check Ins", totalCheckedIn.toString(), [16, 185, 129]);\n    drawMetricBox(15 + (bw + bg)*4, 84, bw, 22, "Check %", attendanceRate + "%", [190, 117, 42]);'
);

fs.writeFileSync('src/App.tsx', code);
console.log("PDF metrics replaced 2");

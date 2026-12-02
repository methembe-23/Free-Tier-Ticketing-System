const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const oldVars = `    const totalRegistrations = adminTickets.length;
    const totalVerified = adminTickets.filter(t => t.confirmed).length;
    const totalCheckedIn = adminTickets.filter(t => t.checkedIn).length;
    const attendanceRate = totalVerified > 0 ? Math.round((totalCheckedIn / totalVerified) * 100) : 0;`;

const newVars = `    const totalRegistrations = adminStats.total;
    const totalVerified = adminStats.verifiedClaims;
    const totalCheckedIn = adminStats.checkedIn;
    const attendanceRate = totalVerified > 0 ? Math.round((totalCheckedIn / totalVerified) * 100) : 0;`;

appCode = appCode.replaceAll(oldVars, newVars);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx");

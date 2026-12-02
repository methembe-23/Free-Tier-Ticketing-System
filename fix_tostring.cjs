const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

appCode = appCode.replaceAll('freshSysStats.maxTickets.toString()', 'String(freshSysStats?.maxTickets || 0)');
appCode = appCode.replaceAll('totalRegistrations.toString()', 'String(totalRegistrations || 0)');
appCode = appCode.replaceAll('totalVerified.toString()', 'String(totalVerified || 0)');
appCode = appCode.replaceAll('totalCheckedIn.toString()', 'String(totalCheckedIn || 0)');
appCode = appCode.replaceAll('val.toString()', 'String(val || 0)');
appCode = appCode.replaceAll('(d.Claims || 0).toString()', 'String(d.Claims || 0)');
appCode = appCode.replaceAll('(d.Confirmed || 0).toString()', 'String(d.Confirmed || 0)');
appCode = appCode.replaceAll('(d.CheckIns || 0).toString()', 'String(d.CheckIns || 0)');

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx to use String()");

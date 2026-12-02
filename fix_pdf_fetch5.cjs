const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const start1 = appCode.indexOf('const generateReportPdf = async () => {');
const end1 = appCode.indexOf('const checkInTimelineData = React.useMemo(() => {'); 
if (start1 !== -1 && end1 !== -1) {
    let funcBody = appCode.substring(start1, end1);
    
    // Replace usages
    funcBody = funcBody.replaceAll('stats.maxTickets', 'freshSysStats.maxTickets');
    funcBody = funcBody.replaceAll('stats?.programStartTime', 'freshSysStats?.programStartTime');
    
    appCode = appCode.substring(0, start1) + funcBody + appCode.substring(end1);
} else {
    console.log("Could not find generateReportPdf");
}


// Now handleExportPDF
const start2 = appCode.indexOf('const handleExportPDF = async () => {');
const end2 = appCode.indexOf('const handleBulkPrint = async () => {');
if (start2 !== -1 && end2 !== -1) {
    let funcBody = appCode.substring(start2, end2);
    
    // Replace usages
    funcBody = funcBody.replaceAll('stats.maxTickets', 'freshSysStats.maxTickets');
    funcBody = funcBody.replaceAll('stats?.programStartTime', 'freshSysStats?.programStartTime');
    funcBody = funcBody.replaceAll('stats?.maxTickets', 'freshSysStats?.maxTickets');
    
    appCode = appCode.substring(0, start2) + funcBody + appCode.substring(end2);
} else {
    console.log("Could not find handleExportPDF");
}

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated selectively");

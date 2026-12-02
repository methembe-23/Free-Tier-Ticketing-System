const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// Inside generateReportPdf
const start1 = appCode.indexOf('const generateReportPdf = async () => {');
const end1 = appCode.indexOf('const checkInTimelineData = React.useMemo(() => {'); 
if (start1 !== -1 && end1 !== -1) {
    let funcBody = appCode.substring(start1, end1);
    
    // Replace usages
    funcBody = funcBody.replace('let stats = stats;', 'let freshSysStats = stats;');
    funcBody = funcBody.replace('stats = await statsRes.json();', 'freshSysStats = await statsRes.json();');
    
    appCode = appCode.substring(0, start1) + funcBody + appCode.substring(end1);
}

// Now handleExportPDF
const start2 = appCode.indexOf('const handleExportPDF = async () => {');
const end2 = appCode.indexOf('const handleBulkPrint = async () => {');
if (start2 !== -1 && end2 !== -1) {
    let funcBody = appCode.substring(start2, end2);
    
    // Replace usages
    funcBody = funcBody.replace('let stats = stats;', 'let freshSysStats = stats;');
    funcBody = funcBody.replace('stats = await statsRes.json();', 'freshSysStats = await statsRes.json();');
    
    appCode = appCode.substring(0, start2) + funcBody + appCode.substring(end2);
}

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated let stats = stats");

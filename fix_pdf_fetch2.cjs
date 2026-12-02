const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const start2 = appCode.indexOf('const handleExportPDF = async () => {');
const end2 = appCode.indexOf('const handleBulkPrint = async () => {');
if (start2 !== -1 && end2 !== -1) {
    let funcBody = appCode.substring(start2, end2);
    
    // the header replacement
    funcBody = funcBody.replace(
        `setIsExportingPDF(true);
    
    const doc = new jsPDF();`,
        `setIsExportingPDF(true);
    let freshTickets = adminTickets;
    let freshStats = adminStats;
    try {
      const [ticketsRes, statsRes] = await Promise.all([
        fetch("/api/tickets"),
        fetch("/api/stats")
      ]);
      if (ticketsRes.ok) freshTickets = await ticketsRes.json();
      if (statsRes.ok) freshStats = await statsRes.json();
    } catch (e) {
      console.warn("Could not fetch real-time data for PDF", e);
    }
    const doc = new jsPDF();`
    );

    // Replace usages
    funcBody = funcBody.replaceAll('adminStats', 'freshStats');
    funcBody = funcBody.replaceAll('adminTickets', 'freshTickets');
    
    appCode = appCode.substring(0, start2) + funcBody + appCode.substring(end2);
} else {
    console.log("Could not find handleExportPDF");
}

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx with fresh fetch for live PDF");

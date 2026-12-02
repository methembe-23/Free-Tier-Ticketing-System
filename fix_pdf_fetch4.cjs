const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const replacementFunc = (match) => {
    return `    setIsExportingPDF(true);
    let freshTickets = adminTickets;
    let freshStats = {
      total: adminStats.total,
      verifiedClaims: adminStats.verifiedClaims,
      checkedIn: adminStats.checkedIn
    };
    let freshSysStats = stats;
    try {
      const [ticketsRes, statsRes] = await Promise.all([
        fetch("/api/tickets"),
        fetch("/api/stats")
      ]);
      if (ticketsRes.ok) {
        freshTickets = await ticketsRes.json();
        freshStats = {
          total: freshTickets.length,
          verifiedClaims: freshTickets.filter(t => t.confirmed).length,
          checkedIn: freshTickets.filter(t => t.checkedIn).length
        };
      }
      if (statsRes.ok) {
        freshSysStats = await statsRes.json();
      }
    } catch (e) {
      console.warn("Could not fetch real-time data for PDF", e);
    }
`;
};

appCode = appCode.replace(/    setIsExportingPDF\(true\);[\s\S]*?    try \{[\s\S]*?const \[ticketsRes, statsRes\] = await Promise\.all\(\[[\s\S]*?fetch\("\/api\/tickets"\),[\s\S]*?fetch\("\/api\/stats"\)[\s\S]*?\]\);[\s\S]*?if \(ticketsRes\.ok\) freshTickets = await ticketsRes\.json\(\);[\s\S]*?if \(statsRes\.ok\) freshStats = await statsRes\.json\(\);[\s\S]*?\} catch \(e\) \{[\s\S]*?console\.warn\("Could not fetch real-time data for PDF", e\);[\s\S]*?\}/g, replacementFunc);

appCode = appCode.replaceAll('stats.maxTickets', 'freshSysStats.maxTickets');
appCode = appCode.replaceAll('stats?.programStartTime', 'freshSysStats?.programStartTime');


fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx");

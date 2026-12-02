const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix fetchPriority
code = code.replace(/fetchpriority/g, "fetchPriority");

// Fix useEffect order
const effectCode = `  useEffect(() => {
    if (stats.registrationsOpen === false || stats.remainingCapacity <= 0 || (stats.deadline && new Date(stats.deadline).getTime() < new Date().getTime())) {
      setRetrieveMode(true);
    }
  }, [stats.registrationsOpen, stats.remainingCapacity, stats.deadline]);`;

code = code.replace(effectCode, "");

const statsDecl = `  const [stats, setStats] = useState({
    totalTickets: 0,
    checkedInCount: 0,
    remainingCapacity: 512,
    totalScans: 0,
    activeCheckIns: 0,
    lastUpdated: new Date().toISOString(),
    eventDate: "2026-09-26T14:00:00.000Z",
    registrationsOpen: true,
    maxTickets: 1000,
    deadline: "2026-09-24T23:59:00.000Z",
    doorsOpenTime: "18:00",
    programStartTime: "19:00",
    whatsappLink: "https://chat.whatsapp.com/GzB9sIeWpBv8qS6a2d9k1t"
  });`;

code = code.replace(statsDecl, statsDecl + "\n\n" + effectCode);

fs.writeFileSync('src/App.tsx', code);
console.log("Fixed!");

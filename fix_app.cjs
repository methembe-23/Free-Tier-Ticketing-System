const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add new state variables
content = content.replace(
  'const [deadlineInput, setDeadlineInput] = useState<string>("");',
  `const [deadlineInput, setDeadlineInput] = useState<string>("");
  const [doorsOpenTimeInput, setDoorsOpenTimeInput] = useState<string>("");
  const [programStartTimeInput, setProgramStartTimeInput] = useState<string>("");
  const [timelineDateRange, setTimelineDateRange] = useState<string>("");
  const [timelineStartHour, setTimelineStartHour] = useState<number>(-1);
  const [timelineEndHour, setTimelineEndHour] = useState<number>(-1);`
);

// 2. Add stats fetch update
content = content.replace(
  'setDeadlineInput(stats.deadline || "");',
  `setDeadlineInput(stats.deadline || "");
      setDoorsOpenTimeInput(stats.doorsOpenTime || "");
      setProgramStartTimeInput(stats.programStartTime || "");`
);

// 3. Add handleUpdateSettings payload
content = content.replace(
  'if (deadlineInput) payload.deadline = new Date(deadlineInput).toISOString();',
  `if (deadlineInput) payload.deadline = new Date(deadlineInput).toISOString();
      if (doorsOpenTimeInput) payload.doorsOpenTime = doorsOpenTimeInput;
      if (programStartTimeInput) payload.programStartTime = programStartTimeInput;`
);

// 4. checkInTimelineData
const oldCheckInTimeline = `const checkInTimelineData = React.useMemo(() => {
    const map = new Map<string, { timeLabel: string, timestamp: number, CheckIns: number }>();
    
    adminTickets.forEach(t => {
      if (t.checkedIn && t.checkedInAt) {
        const d = new Date(t.checkedInAt);
        // Bucket by hour
        const hour = d.getHours();
        const hourLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: true }).format(new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0));
        const key = \`\${d.getFullYear()}-\${d.getMonth()}-\${d.getDate()}-\${hour}\`;
        
        if (!map.has(key)) {
          map.set(key, { 
            timeLabel: hourLabel, 
            timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour).getTime(), 
            CheckIns: 0 
          });
        }
        map.get(key).CheckIns++;
      }
    });
    
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [adminTickets]);`;

const newCheckInTimeline = `const checkInTimelineData = React.useMemo(() => {
    const map = new Map<string, { timeLabel: string, timestamp: number, CheckIns: number }>();
    
    adminTickets.forEach(t => {
      if (t.checkedIn && t.checkedInAt) {
        const d = new Date(t.checkedInAt);
        if (timelineDateRange) {
           const dStr = \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, '0')}-\${String(d.getDate()).padStart(2, '0')}\`;
           if (dStr !== timelineDateRange) return;
        }
        const hour = d.getHours();
        if (timelineStartHour !== -1 && hour < timelineStartHour) return;
        if (timelineEndHour !== -1 && hour > timelineEndHour) return;

        const hourLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: true }).format(new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0));
        const key = \`\${d.getFullYear()}-\${d.getMonth()}-\${d.getDate()}-\${hour}\`;
        
        if (!map.has(key)) {
          map.set(key, { 
            timeLabel: hourLabel, 
            timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour).getTime(), 
            CheckIns: 0 
          });
        }
        map.get(key).CheckIns++;
      }
    });
    
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [adminTickets, timelineDateRange, timelineStartHour, timelineEndHour]);`;

content = content.replace(oldCheckInTimeline, newCheckInTimeline);

fs.writeFileSync('src/App.tsx', content);
console.log("Replaced checkInTimelineData and state variables.");

const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Insert checkInTimelineData
const hookStr = `
  const checkInTimelineData = React.useMemo(() => {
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
  }, [adminTickets]);
`;
content = content.replace('  const [isExportingPDF, setIsExportingPDF] = useState(false);', hookStr + '\n  const [isExportingPDF, setIsExportingPDF] = useState(false);');

// Insert Timeline Chart in UI
const chartStr = `
                      {/* CHECK-IN RATE TIMELINE */}
                      <div className="p-5 border-b border-white/5 bg-[#070302]/30 block mt-4">
                        <h4 className="text-xs font-bold text-metallic font-serif tracking-widest mb-6 text-center md:text-left">HOURLY CHECK-IN RATE</h4>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={checkInTimelineData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#34d399" strokeOpacity={0.1} vertical={false} />
                              <XAxis dataKey="timeLabel" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} dy={10} />
                              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} />
                              <Tooltip 
                                cursor={{ fill: 'rgba(52,211,153,0.1)' }}
                                contentStyle={{ backgroundColor: '#110805', borderColor: 'rgba(52,211,153,0.2)', borderRadius: '8px', fontSize: '11px', fontFamily: 'sans-serif' }}
                                itemStyle={{ fontFamily: 'monospace', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.8, paddingTop: '10px' }} iconType="circle" />
                              <Bar dataKey="CheckIns" name="Check-ins per Hour" fill="#34d399" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
`;
content = content.replace(/<\/div>\s*<div className="p-8 mt-4 flex justify-center print:hidden border-t border-white\/5"/, `</div>\n${chartStr}\n                      <div className="p-8 mt-4 flex justify-center print:hidden border-t border-white/5"`);

// Add ticket flip animation
content = content.replace(
  /<motion\.div\s*key="active-ticket-view"\s*initial={{ opacity: 0, scale: 0\.95 }}\s*animate={{ opacity: 1, scale: 1 }}\s*exit={{ opacity: 0, scale: 0\.95 }}\s*className="space-y-4"\s*>/g,
  `<motion.div
                        key="active-ticket-view"
                        initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                        exit={{ opacity: 0, scale: 0.8, rotateY: -90 }}
                        transition={{ type: "spring", duration: 0.8, bounce: 0.3 }}
                        className="space-y-4"
                        style={{ perspective: 1000 }}
                      >`
);

fs.writeFileSync('src/App.tsx', content);

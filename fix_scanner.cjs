const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

// The manual verify block inside scanner
const manualVerifyBlock = `
                    <div className="w-full mt-6 mb-2 pt-6 relative border-t border-white/5">
                      <p className="text-[10px] text-stone-500 mb-3 text-center uppercase tracking-widest font-bold">Or verify manually</p>
                      <form onSubmit={handleManualScan} className="flex flex-col relative z-50 w-full max-w-xl mx-auto gap-3">
                         <div className="relative flex flex-col sm:flex-row gap-2">
                           <div className="flex gap-2 w-full sm:w-auto">
                            <select
                               value={manualSearchStatus}
                               onChange={(e) => setManualSearchStatus(e.target.value as any)}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="all">All</option>
                              <option value="checked-in">Checked-In</option>
                              <option value="pending">Pending</option>
                            </select>
                            <select
                               value={manualSearchType}
                               onChange={(e) => {
                                 setManualSearchType(e.target.value as 'code' | 'name');
                                 if (e.target.value === 'code') setManualCode("unshaken-");
                                 else setManualCode("");
                               }}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="code">By Code</option>
                              <option value="name">By Name</option>
                            </select>
                           </div>
                            <input
                               type="text"
                              value={manualCode}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (manualSearchType === 'code') {
                                  if (val.length < "unshaken-".length) {
                                     setManualCode("unshaken-");
                                  } else if (!val.startsWith("unshaken-")) {
                                     // Prevent removing prefix
                                  } else {
                                     setManualCode(val);
                                  }
                                } else {
                                  setManualCode(val);
                                }
                              }}
                              className="w-full flex-1 bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-0"
                              placeholder={manualSearchType === 'code' ? "Code..." : "Name..."}
                            />
                            {manualCode.trim().length >= (manualSearchType === 'code' ? 10 : 2) && (
                               <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#110805] border border-gold-500/30 rounded-xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] z-[100] overflow-hidden max-h-48 overflow-y-auto">
                                  {adminTickets
                                    .filter(t => manualSearchType === 'code' ? t.id.toLowerCase().includes(manualCode.toLowerCase()) : (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase())))
                                    .filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? t.checkedIn : !t.checkedIn))
                                    .slice(0, 5)
                                    .map(t => (
                                      <div 
                                        key={t.id} 
                                        className={\`px-4 py-3 border-b border-gold-500/10 cursor-pointer flex justify-between items-center transition-colors \${t.checkedIn ? 'opacity-50 hover:bg-red-500/10' : 'hover:bg-gold-500/10'}\`}
                                        onClick={async () => {
                                           if (t.checkedIn) {
                                              setManualCode("");
                                              setScanResult({ message: \`ALREADY VERIFIED: \${t.firstName} \${t.lastName} already checked in!\`, type: 'error', ticket: t }); triggerErrorHaptic();
                                           } else {
                                              await toggleCheckIn(t.id, t.checkedIn, true);
                                              playCheckInSound();
                if ("vibrate" in navigator) navigator.vibrate([100]);
                                              setScanResult({ message: \`Success! Checked in \${t.firstName} \${t.lastName}...\`, type: 'success', ticket: t });
                                              setTimeout(() => setManualCode(""), 1500);
                                              if (autoCloseScannerOnSuccessRef.current) {
                                                setTimeout(() => {
                                                  setIsScanning(false);
                                                  setScanResult(null);
                                                }, 1500);
                                              }
                                           }
                                        }}
                                      >
                                         <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                              <span className="text-stone-200 font-bold text-sm">{t.firstName} {t.lastName}</span>
                                            </div>
                                            <span className="text-gold-500/60 font-mono text-[10px] uppercase">{t.id}</span>
                                         </div>
                                         <span 
                                           className={\`text-xs px-2 py-1 rounded-md font-bold uppercase tracking-widest \${t.checkedIn ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}\`}
                                         >
                                           {t.checkedIn ? 'Checked In' : 'Verify'}
                                         </span>
                                      </div>
                                    ))}
                                    {adminTickets.filter(t => (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase()) || t.id.toLowerCase().includes(manualCode.toLowerCase()))).filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? t.checkedIn : !t.checkedIn)).length === 0 && (
                                      <div className="px-4 py-3 text-stone-500 text-xs text-center">No guests found</div>
                                    )}
                               </div>
                            )}
                         </div>
                         <button type="submit" disabled={!manualCode.trim() || scanBlockRef.current} className="bg-gold-500 text-stone-900 px-6 py-3 w-full rounded-xl font-bold tracking-tight disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(190,117,42,0.4)] transition-all flex justify-center mt-1">
                           Verify Ticket Manually
                         </button>
                      </form>
                    </div>
`;

content = content.replace(
  '<p className="text-[10px] uppercase tracking-widest text-stone-500 mt-4 text-center">Center guest QR code inside the camera preview.</p>',
  `<p className="text-[10px] uppercase tracking-widest text-stone-500 mt-4 text-center">Center guest QR code inside the camera preview.</p>\n${manualVerifyBlock}`
);

// Aspect ratio and styling for QR code container
content = content.replace(
  '{ fps: 10, qrbox: { width: 250, height: 250 } },',
  '{ fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },'
);

content = content.replace(
  '<div className="w-full relative rounded-2xl overflow-hidden bg-black flex items-center justify-center min-h-[300px]">',
  '<div className="w-full relative rounded-2xl overflow-hidden bg-black flex items-center justify-center aspect-square max-h-[50vh]">'
);

content = content.replace(
  '<div id="qr-reader" className="w-full flex-1 overflow-hidden bg-black text-white [&>video]:object-cover [&>video]:w-full [&>video]:h-full [&_#qr-shaded-region]:hidden border-0"></div>',
  '<div id="qr-reader" className="w-full h-full flex-1 overflow-hidden bg-black text-white [&>video]:object-cover [&>video]:w-full [&>video]:h-full [&>video]:absolute [&>video]:inset-0 [&_#qr-shaded-region]:hidden border-0 relative"></div>'
);

fs.writeFileSync('src/App.tsx', content);
console.log("Updated Scanner block");

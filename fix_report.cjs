const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const target1 = `                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Total Registered
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-indigo-400">
                                    {adminTickets.length}
                                  </span>
                                  <span className="text-[10px] text-stone-400 font-mono">Claims</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div className="bg-indigo-500 h-full rounded-full w-full"></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Verified Attendees
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-400">
                                    {adminTickets.filter(t => t.checkedIn).length}
                                  </span>
                                  <span className="text-[10px] text-emerald-500/80 font-mono">Arrived</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminTickets.length > 0 ? (adminTickets.filter(t => t.checkedIn).length / adminTickets.length) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  No-Show/Waiting
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-amber-500">
                                    {adminTickets.length - adminTickets.filter(t => t.checkedIn).length}
                                  </span>
                                  <span className="text-[10px] text-amber-500/80 font-mono">Remaining</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminTickets.length > 0 ? ((adminTickets.length - adminTickets.filter(t => t.checkedIn).length) / adminTickets.length) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Attendance Rate
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-gold-400">
                                    {adminTickets.length > 0 ? Math.round((adminTickets.filter(t => t.checkedIn).length / adminTickets.length) * 100) : 0}%
                                  </span>
                                  <span className="text-[10px] text-gold-500/80 font-mono font-bold">Checked In</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-gold-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminTickets.length > 0 ? (adminTickets.filter(t => t.checkedIn).length / adminTickets.length) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>
                            </div>`;

const replacement1 = `                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Total Registered
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-indigo-400">
                                    {adminStats.total}
                                  </span>
                                  <span className="text-[10px] text-stone-400 font-mono">Claims</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div className="bg-indigo-500 h-full rounded-full w-full"></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Verified Attendees
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-400">
                                    {adminStats.checkedIn}
                                  </span>
                                  <span className="text-[10px] text-emerald-500/80 font-mono">Arrived</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminStats.verifiedClaims > 0 ? (adminStats.checkedIn / adminStats.verifiedClaims) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  No-Show/Waiting
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-amber-500">
                                    {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}
                                  </span>
                                  <span className="text-[10px] text-amber-500/80 font-mono">Remaining</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminStats.verifiedClaims > 0 ? (Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn) / adminStats.verifiedClaims) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                  Attendance Rate
                                </span>
                                <div className="flex items-baseline gap-2 mt-3">
                                  <span className="text-3xl sm:text-4xl font-black font-mono text-gold-400">
                                    {adminStats.verifiedClaims > 0 ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) : 0}%
                                  </span>
                                  <span className="text-[10px] text-gold-500/80 font-mono font-bold">Checked In</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                  <div 
                                    className="bg-gold-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: \`\${adminStats.verifiedClaims > 0 ? (adminStats.checkedIn / adminStats.verifiedClaims) * 100 : 0}%\` }}
                                  ></div>
                                </div>
                              </div>
                            </div>`;

appCode = appCode.replace(target1, replacement1);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx metric cards grid.");

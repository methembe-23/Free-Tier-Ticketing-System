const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

const target2 = `                  <div className="grid grid-cols-4 gap-4 bg-gray-50 border border-gray-300 rounded-xl p-3 mb-2 text-center">
                    <div className="flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Registered</span>
                      <span className="text-lg font-black font-mono text-gray-900">{adminTickets.filter(t => t.confirmed).length}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Checked In</span>
                      <span className="text-lg font-black font-mono text-emerald-700">{adminTickets.filter(t => t.confirmed && t.checkedIn).length}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">No Shows / Waiting</span>
                      <span className="text-lg font-black font-mono text-amber-700">{adminTickets.filter(t => t.confirmed && !t.checkedIn).length}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Attendance Rate</span>
                      <span className="text-lg font-black font-mono text-blue-700">
                        {adminTickets.filter(t => t.confirmed).length > 0 
                          ? Math.round((adminTickets.filter(t => t.confirmed && t.checkedIn).length / adminTickets.filter(t => t.confirmed).length) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </div>`;

const replacement2 = `                  <div className="grid grid-cols-4 gap-4 bg-gray-50 border border-gray-300 rounded-xl p-3 mb-2 text-center">
                    <div className="flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Registered</span>
                      <span className="text-lg font-black font-mono text-gray-900">{adminStats.verifiedClaims}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Checked In</span>
                      <span className="text-lg font-black font-mono text-emerald-700">{adminStats.checkedIn}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">No Shows / Waiting</span>
                      <span className="text-lg font-black font-mono text-amber-700">{Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Attendance Rate</span>
                      <span className="text-lg font-black font-mono text-blue-700">
                        {adminStats.verifiedClaims > 0 
                          ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </div>`;

appCode = appCode.replace(target2, replacement2);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated App.tsx HTML stats.");

const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<PieChart>[\s\S]*?<\/PieChart>[\s\S]*?<div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">[\s\S]*?<\/div>/;

const replacement = `<PieChart>
                                <Pie
                                  data={[
                                    { name: 'Unverified', value: Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn) },
                                    { name: 'Checked In', value: adminStats.checkedIn }
                                  ]}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={22}
                                  outerRadius={30}
                                  startAngle={90}
                                  endAngle={-270}
                                  dataKey="value"
                                  stroke="none"
                                  isAnimationActive={true}
                                >
                                  <Cell key="cell-0" fill="rgba(255,255,255,0.05)" />
                                  <Cell key="cell-1" fill="#10b981" />
                                </Pie>
                              </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                              <span className="text-sm font-extrabold font-sans text-emerald-400 leading-none">
                                 {adminStats.verifiedClaims > 0 ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) : 0}%
                              </span>
                            </div>`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/App.tsx', code);
console.log("Pie chart fixed");

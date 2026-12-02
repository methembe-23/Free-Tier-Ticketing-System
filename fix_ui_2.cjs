const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const uiAddition = `
                            </div>
                            <div className="space-y-2 md:col-span-2 mt-4 pb-4 border-b border-white/5">
                              <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Master Registration Toggle</label>
                              <div className="flex items-center justify-between p-4 bg-[#070302] border border-gold-500/20 rounded-xl">
                                <div>
                                  <p className="text-sm text-gold-500 font-medium">Registrations Status: {registrationsOpenInput ? "OPEN" : "CLOSED"}</p>
                                  <p className="text-[10px] text-stone-500 mt-1">If disabled, no one will be able to claim tickets even if capacity remains.</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setRegistrationsOpenInput(!registrationsOpenInput)}
                                  className={\`relative w-12 h-6 rounded-full flex items-center transition-colors duration-300 cursor-pointer \${registrationsOpenInput ? 'bg-gold-500/80' : 'bg-stone-800'}\`}
                                >
                                  <div className={\`absolute w-4 h-4 rounded-full bg-white transition-transform duration-300 \${registrationsOpenInput ? 'translate-x-7' : 'translate-x-1'}\`} />
                                </button>
                              </div>
                            </div>
                            <div className="space-y-2 md:col-span-2 mt-4">`;

code = code.replace(
  '</div>\n                              <div className="space-y-2 md:col-span-2 mt-4">',
  uiAddition
);

fs.writeFileSync('src/App.tsx', code);
console.log("Updated App.tsx with toggle UI properly");

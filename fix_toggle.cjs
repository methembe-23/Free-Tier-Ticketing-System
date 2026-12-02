const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<div className="space-y-2 md:col-span-2 mt-4 pb-4 border-b border-white\/5">\s*<label className="text-xs uppercase tracking-widest font-bold text-stone-400">Master Registration Toggle<\/label>\s*<div className="flex items-center justify-between p-4 bg-\[#070302\] border border-gold-500\/20 rounded-xl">\s*<div>\s*<p className="text-sm text-gold-500 font-medium">Registrations Status: \{registrationsOpenInput \? "OPEN" : "CLOSED"\}<\/p>\s*<p className="text-\[10px\] text-stone-500 mt-1">If disabled, no one will be able to claim tickets even if capacity remains\.<\/p>\s*<\/div>\s*<button\s*type="button"\s*onClick=\{[^{}]*\}\s*className=\{`relative w-12 h-6 rounded-full flex items-center transition-colors duration-300 cursor-pointer \$\{registrationsOpenInput \? 'bg-gold-500\/80' : 'bg-stone-800'\}`\}\s*>\s*<div className=\{`absolute w-4 h-4 rounded-full bg-white transition-transform duration-300 \$\{registrationsOpenInput \? 'translate-x-7' : 'translate-x-1'\}`\} \/>\s*<\/button>\s*<\/div>\s*<\/div>/;

const replacement = `<div className="space-y-2 md:col-span-2 mt-4 pb-4 border-b border-white/5">
                              <label className="text-xs uppercase tracking-widest font-bold text-stone-400 block mb-1">Master Registration Toggle</label>
                              <button
                                type="button"
                                onClick={() => setRegistrationsOpenInput(!registrationsOpenInput)}
                                className={\`w-full text-left p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-4 \${
                                  registrationsOpenInput
                                    ? "bg-[#be752a]/10 border-[#be752a]/40 shadow-[0_0_15px_rgba(190,117,42,0.08)] text-white"
                                    : "bg-white/[0.02] border-white/5 text-stone-300 hover:border-white/10"
                                }\`}
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex items-center gap-2">
                                    <h5 className={\`font-bold text-sm \${registrationsOpenInput ? "text-amber-400" : "text-stone-500"}\`}>
                                      Registrations Status: {registrationsOpenInput ? "OPEN" : "CLOSED"}
                                    </h5>
                                  </div>
                                  <p className="text-[10px] text-stone-400 leading-normal">
                                    If disabled, no one will be able to claim tickets even if capacity remains.
                                  </p>
                                </div>
                                <div className="flex-shrink-0">
                                  <div className={\`w-14 h-7 rounded-full p-0.5 transition-colors relative flex items-center \${registrationsOpenInput ? "bg-amber-500" : "bg-stone-800 border border-stone-700"}\`}>
                                    <div className={\`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 \${registrationsOpenInput ? "translate-x-7" : "translate-x-0"}\`} />
                                  </div>
                                </div>
                              </button>
                            </div>`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/App.tsx', code);
console.log("Toggle fixed");

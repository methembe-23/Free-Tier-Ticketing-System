const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add state for registrationsOpenInput
code = code.replace(
  'const [capacityInput, setCapacityInput] = useState<string>("");',
  'const [capacityInput, setCapacityInput] = useState<string>("");\n  const [registrationsOpenInput, setRegistrationsOpenInput] = useState<boolean>(true);'
);

// Initialize it in the useEffect
code = code.replace(
  'if (stats.whatsappLink) {',
  'if (stats.registrationsOpen !== undefined) {\n        setRegistrationsOpenInput(stats.registrationsOpen);\n      }\n      if (stats.whatsappLink) {'
);

// Add to payload
code = code.replace(
  'if (whatsappLinkInput !== undefined) payload.whatsappLink = whatsappLinkInput;',
  'if (whatsappLinkInput !== undefined) payload.whatsappLink = whatsappLinkInput;\n      payload.registrationsOpen = registrationsOpenInput;'
);

// Add toggle to the UI
const uiAddition = `
                              <div className="space-y-2 md:col-span-2 mt-2 pb-4 border-b border-white/5">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Master Registration Toggle</label>
                                <div className="flex items-center justify-between p-4 bg-[#070302] border border-gold-500/20 rounded-xl">
                                  <div>
                                    <p className="text-sm text-gold-500 font-medium">Registrations Status: {registrationsOpenInput ? "OPEN" : "CLOSED"}</p>
                                    <p className="text-[10px] text-stone-500 mt-1">If disabled, no one will be able to claim tickets even if capacity remains.</p>
                                  </div>
                                  <button
                                    onClick={() => setRegistrationsOpenInput(!registrationsOpenInput)}
                                    className={\`w-12 h-6 rounded-full flex items-center transition-colors duration-300 \${registrationsOpenInput ? 'bg-gold-500/80' : 'bg-stone-800'}\`}
                                  >
                                    <div className={\`w-4 h-4 rounded-full bg-white transition-transform duration-300 \${registrationsOpenInput ? 'translate-x-7' : 'translate-x-1'}\`} />
                                  </button>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">`;

code = code.replace(
  '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">',
  uiAddition
);

fs.writeFileSync('src/App.tsx', code);
console.log("Updated App.tsx with toggle UI");

const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const overlayCode = `                    {batteryLevel !== null && batteryLevel < 10 && !batteryCharging && !batteryWarningDismissed && isScanning && (
                      <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md rounded-3xl">
                        <div className="bg-[#2a0808] border border-red-500/40 p-8 rounded-3xl shadow-2xl shadow-red-900/50 flex flex-col items-center text-center max-w-sm w-full animate-in zoom-in-95 duration-200">
                          <div className="w-20 h-20 bg-red-500/15 rounded-full flex items-center justify-center mb-5 border border-red-500/30">
                            <BatteryLow className="w-10 h-10 text-red-500 animate-pulse" />
                          </div>
                          <h3 className="text-2xl font-black text-red-400 font-sans tracking-wide mb-3 uppercase">Critical Battery</h3>
                          <p className="text-red-200/80 text-sm mb-8 leading-relaxed font-mono">
                            Device battery is below 10%. Please swap devices or connect a charger immediately to prevent check-in interruption.
                          </p>
                          <button 
                            onClick={() => setBatteryWarningDismissed(true)}
                            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg hover:shadow-red-500/20 transition-all font-sans tracking-widest text-sm uppercase flex items-center justify-center gap-2 cursor-pointer border-0"
                          >
                            <X className="w-5 h-5" />
                            Dismiss Warning
                          </button>
                        </div>
                      </div>
                    )}
`;

code = code.replace(
  '{/* STANDALONE SCANNER VIEW CONTAINER */}\\n                    <div className={isScanning ? "block w-full" : "hidden"}>',
  '{/* STANDALONE SCANNER VIEW CONTAINER */}\\n                    <div className={isScanning ? "block w-full" : "hidden"}>\\n' + overlayCode
);

fs.writeFileSync('src/App.tsx', code);

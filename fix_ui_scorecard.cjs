const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<div className="grid grid-cols-2 md:grid-cols-5 border-b border-white\/5 bg-white\/1">/;
const newHtml = `<div className="grid grid-cols-2 md:grid-cols-6 border-b border-white/5 bg-white/1">
                        <div className="p-5 text-center border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-stone-300 block pb-1">
                            {stats.maxTickets}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Max Capacity</span>
                        </div>`;

code = code.replace(regex, newHtml);

fs.writeFileSync('src/App.tsx', code);
console.log("Scorecard updated");

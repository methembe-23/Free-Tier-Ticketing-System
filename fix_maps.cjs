const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<span className="font-mono text-\[11px\] text-stone-300 block">\s*Avondale Centre, Harare\s*<\/span>\s*<\/div>\s*<\/div>/m;
const match = content.match(regex);
if (match) {
    const replaced = `<span className="font-mono text-[11px] text-stone-300 block">
                                Avondale Centre, Harare
                              </span>
                            </div>
                            <a 
                                href="https://maps.google.com/?q=7+Arts+Theatre,+Avondale+Centre,+Harare" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-400 text-[10px] font-bold uppercase tracking-wider hover:bg-gold-500/20 transition-colors w-max relative z-10 hide-print"
                            >
                                <MapPin className="w-3 h-3" />
                                Get Directions
                            </a>
                          </div>`;
    content = content.replace(match[0], replaced);
    fs.writeFileSync('src/App.tsx', content);
}

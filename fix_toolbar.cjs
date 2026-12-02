const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<div className="flex items-center gap-2" title=\{isOffline \? "Working in Offline Mode - No Database Sync" : "Online - Database Synced"\}>[\s\S]*?<\/div>/m;
const match = content.match(regex);
if (match) {
    let replaced = `<div className="flex items-center gap-2" title={isOffline ? "Offline - Syncing Disabled" : "Online - Syncing Live"}>
                          <span className="relative flex h-2.5 w-2.5">
                            {isOffline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>}
                            <span className={\`relative inline-flex rounded-full h-2.5 w-2.5 \${isOffline ? 'bg-red-500' : 'bg-emerald-500'}\`}></span>
                          </span>
                          <span className={\`text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border \${isOffline ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}\`}>
                            {isOffline ? 'Offline - Syncing Disabled' : 'Online - Syncing Live'}
                          </span>
                        </div>`;
    content = content.replace(match[0], replaced);
    fs.writeFileSync('src/App.tsx', content);
}

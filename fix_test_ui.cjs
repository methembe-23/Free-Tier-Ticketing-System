const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  'const [testEmailInput, setTestEmailInput] = useState<string>("");',
  `const [testEmailInput, setTestEmailInput] = useState<string>("");
  const [testEmailTarget, setTestEmailTarget] = useState<string>("primary");`
);

content = content.replace(
  'body: JSON.stringify({ email: testEmailInput.trim(), passkey: adminPassword || "GadziriraTeramira" })',
  'body: JSON.stringify({ email: testEmailInput.trim(), target: testEmailTarget, passkey: adminPassword || "GadziriraTeramira" })'
);

const testEmailUiBlock = `
                          <div className="flex gap-4 items-end flex-wrap">
                            <div className="flex-1 space-y-2 min-w-[200px]">
                              <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Test Email Address</label>
                              <input
                                type="email"
                                value={testEmailInput}
                                onChange={(e) => setTestEmailInput(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full bg-[#070302] border border-indigo-500/20 text-indigo-400 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-indigo-500/50"
                              />
                            </div>
                            <div className="space-y-2">
                               <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Target SMTP</label>
                               <select
                                  value={testEmailTarget}
                                  onChange={(e) => setTestEmailTarget(e.target.value)}
                                  className="w-full bg-[#070302] border border-indigo-500/20 text-indigo-400 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-indigo-500/50"
                               >
                                  <option value="primary">Primary (SMTP 1)</option>
                                  <option value="secondary">Secondary (SMTP 2)</option>
                                  <option value="tertiary">Tertiary (SMTP 3)</option>
                               </select>
                            </div>
                            <button
                              onClick={handleSendTestEmail}
                              disabled={isSendingTestEmail || !testEmailInput.trim()}
                              className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/50 hover:bg-indigo-500 hover:text-white px-6 py-3 rounded-xl font-bold tracking-tight disabled:opacity-50 transition-all flex items-center justify-center gap-2 h-[46px] min-w-[140px]"
                            >
                              <Send className="w-4 h-4" />
                              {isSendingTestEmail ? "Sending..." : "Send Sample"}
                            </button>
                          </div>
`;

content = content.replace(
  /<div className="flex gap-4 items-end">[\s\S]*?<\/button>\n\s*<\/div>/,
  testEmailUiBlock.trim()
);

fs.writeFileSync('src/App.tsx', content);
console.log("Updated UI for test email");

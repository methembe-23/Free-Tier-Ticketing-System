const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<motion\.div\s*key="active-ticket-view"\s*initial={{ opacity: 0, scale: 0\.8, rotateY: 90 }}\s*animate={{ opacity: 1, scale: 1, rotateY: 0 }}\s*exit={{ opacity: 0, scale: 0\.8, rotateY: -90 }}\s*transition={{ type: "spring", duration: 0\.8, bounce: 0\.3 }}\s*className="space-y-4"\s*style={{ perspective: 1000 }}\s*>/m;
const match = content.match(regex);
if (match) {
    const replaced = `<motion.div
                        key="active-ticket-view"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-4"
                      >`;
    content = content.replace(match[0], replaced);
    fs.writeFileSync('src/App.tsx', content);
} else {
    console.log("NOT FOUND");
}

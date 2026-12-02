const fs = require('fs');
['src/App.tsx', 'server.ts', 'index.html'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/_LEO1641 \(1\)\.jpeg/g, 'leo1641.jpeg');
  content = content.replace(/_LEO1641%20\(1\)\.jpeg/g, 'leo1641.jpeg');
  // Handle index.html OG image replacement
  if (file === 'index.html') {
    content = content.replace(/<meta property="og:image" content="\/U30-3.png" \/>/g, '<meta property="og:image" content="/leo1641.jpeg" />');
    content = content.replace(/<meta property="twitter:image" content="\/U30-3.png" \/>/g, '<meta property="twitter:image" content="/leo1641.jpeg" />');
    content = content.replace(/<meta property="og:title" content="[^"]+" \/>/g, '<meta property="og:title" content="Unshaken Concert Ticketing" />');
    content = content.replace(/<meta property="twitter:title" content="[^"]+" \/>/g, '<meta property="twitter:title" content="Unshaken Concert Ticketing" />');
  }
  fs.writeFileSync(file, content);
});
console.log("Replaced image references");

const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

// Replace subtitle font
serverCode = serverCode.replaceAll(
`            .subtitle {
              font-family: monospace;
              text-transform: uppercase;
              letter-spacing: 2px;
              color: #be752a;
              font-size: 10px;
              display: block;
              margin-bottom: 20px;
            }`,
`            .subtitle {
              font-family: 'Inter', sans-serif;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 3px;
              color: #be752a;
              font-size: 11px;
              display: block;
              margin-bottom: 20px;
            }`
);

// Replace title
serverCode = serverCode.replace('<title>Pass Activated! - UNSHAKEN</title>', '<title>Ticket Activated - UNSHAKEN</title>');

// Replace header and button
serverCode = serverCode.replace(
`            <h1>Pass Activated!</h1>
            <p>Your entry pass has been successfully activated and is now linked to your device.</p>
            <a href="/" class="btn">Return to Home</a>`,
`            <h1>Ticket Activated</h1>
            <p>Your entry pass has been successfully activated and is now linked to your device.</p>
            <a href="/?confirmedId=${'${ticket.id}'}&email=${'${encodeURIComponent(ticket.email)}'}" class="btn">View Ticket</a>`
);

fs.writeFileSync('server.ts', serverCode);
console.log("Replaced HTML text in server.ts");

// App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// In App.tsx, we have "30th Anniversary Concert Pass" rendered as a subtitle in a few places.
appCode = appCode.replaceAll(
`font-mono tracking-widest uppercase text-gold-500`,
`font-sans font-bold tracking-[0.2em] uppercase text-gold-500`
);

fs.writeFileSync('src/App.tsx', appCode);
console.log("Replaced HTML text in App.tsx");

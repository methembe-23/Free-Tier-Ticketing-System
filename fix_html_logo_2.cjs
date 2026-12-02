const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// I will just regenerate the entire baseHtml logic string for the 3 instances.
// Instances: 404 block, 403 block, 200 block.

const generateHtml = (title, heading, pText, isError = false) => `      <html>
        <head>
          <title>${title} - UNSHAKEN</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light dark">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,600&family=Inter:wght@400;500;700;900&display=swap');
            :root {
              color-scheme: light dark;
              supported-color-schemes: light dark;
            }
            body {
              background-color: #f8f5f0;
              color: #1a1a1a;
              font-family: 'Inter', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
              box-sizing: border-box;
            }
            .card {
              text-align: center;
              border: 1px solid rgba(190,117,26,0.2);
              padding: 40px 30px;
              border-radius: 20px;
              max-width: 500px;
              background-color: #ffffff;
              box-shadow: 0 10px 40px rgba(0,0,0,0.05);
            }
            .u30-logo {
              width: 120px;
              height: 120px;
              margin: 0 auto 15px;
              object-fit: contain;
            }
            .title-brand {
              font-family: 'Cinzel', serif;
              font-weight: 900;
              text-transform: uppercase;
              color: #be752a;
              font-size: 14px;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            .subtitle {
              font-family: monospace;
              text-transform: uppercase;
              letter-spacing: 2px;
              color: #be752a;
              font-size: 10px;
              display: block;
              margin-bottom: 20px;
            }
            h1 {
              font-family: 'Cinzel', serif;
              color: ${isError ? '#ef4444' : '#be752a'};
              font-size: 28px;
              margin-top: 0;
              margin-bottom: 12px;
              letter-spacing: 1px;
            }
            p {
              color: #4a4a4a;
              font-size: 15px;
              line-height: 1.6;
              margin-bottom: 35px;
              opacity: 0.9;
            }
            .btn {
              display: inline-block;
              padding: 14px 32px;
              background: linear-gradient(135deg, #ebd3a1 0%, #deae64 40%, #be752a 100%);
              color: #0c0703;
              text-decoration: none;
              border-radius: 30px;
              font-weight: 600;
              font-size: 14px;
              letter-spacing: 0.5px;
              box-shadow: 0 4px 15px rgba(190,117,42,0.25);
              transition: all 0.3s ease;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(190,117,42,0.4);
            }
            @media (prefers-color-scheme: dark) {
              body {
                background-color: #0c0703;
                color: #f4ebd2;
              }
              .card {
                background-color: #0f0805;
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                border-color: rgba(190,117,26,0.3);
              }
              .title-brand {
                color: #d0903c;
              }
              p {
                color: ${isError ? '#fca5a5' : '#ebd3a1'};
              }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <img src="/U30-4.png" alt="U30 Logo" class="u30-logo" />
            <div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>
            <span class="subtitle">30th Anniversary Concert Pass</span>
            <h1>${heading}</h1>
            <p>${pText}</p>
            <a href="/" class="btn">Return to Home</a>
          </div>
        </body>
      </html>`;

// The file has 3 blocks of res.status(...).send(`<html>...</html>`) or res.send(`<html>...</html>`)
// 1. Pass Not Found: res.status(404).send(`<html>...</html>`);
// 2. Event Full: res.status(403).send(`<html>...</html>`);
// 3. Pass Activated: res.send(`<html>...</html>`);

// Let's use regex to replace them
code = code.replace(/res\.status\(404\)\.send\(\`[\s\S]*?\`\);/, "res.status(404).send(`" + generateHtml('Pass Not Found', 'Pass Not Found', 'The registration ticket code is invalid or does not exist.', true).trim() + "`);");
code = code.replace(/res\.status\(403\)\.send\(\`[\s\S]*?\`\);/, "res.status(403).send(`" + generateHtml('Event Full', 'Event Full', 'Unfortunately, all available spots have been filled by other users who confirmed their tickets before you. Please contact the administrator or event organizers to manually allocate a ticket for you.', true).trim() + "`);");
code = code.replace(/res\.send\(\`[\s\S]*?\`\);/, "res.send(`" + generateHtml('Pass Activated!', 'Pass Activated!', 'Your entry pass has been successfully activated and is now linked to your device.', false).trim() + "`);");

fs.writeFileSync('server.ts', code);

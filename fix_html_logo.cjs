const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// I'll update the baseHtml variable in server.ts. First I need to find the existing block.
// Instead of a complex regex, I can just replace the specific string.
const oldImg = '<img src="/_LEO1641%20(1).jpeg" alt="Unshaken Music Ministry" class="hero-img" />';
const newImg = '<img src="/U30-4.png" alt="U30 Logo" class="u30-logo" />\\n            <div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>\\n            <span class="subtitle">30th Anniversary Concert Pass</span>';

const oldStyle = '.hero-img {\\n              width: 100%;\\n              max-width: 440px;\\n              border-radius: 12px;\\n              margin-bottom: 25px;\\n              box-shadow: 0 4px 15px rgba(0,0,0,0.1);\\n              border: 1px solid rgba(190,117,26,0.15);\\n            }';

const newStyle = '.u30-logo {\\n              width: 120px;\\n              height: 120px;\\n              margin: 0 auto 15px;\\n              object-fit: contain;\\n            }\\n            .subtitle {\\n              font-family: monospace;\\n              text-transform: uppercase;\\n              letter-spacing: 2px;\\n              color: #be752a;\\n              font-size: 10px;\\n              display: block;\\n              margin-bottom: 20px;\\n            }';

code = code.replace(oldImg, newImg);
// Remove the existing title-brand line because it's replaced above to keep it ordered
code = code.replace('<div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>', '');

code = code.replace(oldStyle, newStyle);

fs.writeFileSync('server.ts', code);

const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /subject: "Your UNSHAKEN 30th Anniversary Entrance Pass",/;
content = content.replace(regex, `subject: "Your UNSHAKEN 30th Anniversary Entrance Pass",
    headers: {
      'List-Unsubscribe': \`<mailto:\${fromEmail}?subject=unsubscribe>\`,
      'Precedence': 'Bulk',
      'X-Auto-Response-Suppress': 'OOF, DR, RN, NRN, AutoReply'
    },`);

const secRegex = /from: secFrom/;
content = content.replace(secRegex, `from: secFrom,
        headers: mailOptions.headers`);

fs.writeFileSync('server.ts', content);

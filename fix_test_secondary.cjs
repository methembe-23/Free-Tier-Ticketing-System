const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

content = content.replace(
  'if (!process.env.SMTP_HOST_2 || !process.env.SMTP_USER_2 || !process.env.SMTP_PASS_2) {',
  'if (!(process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC) || !(process.env.SMTP_USER_2 || process.env.SMTP_USER_SEC) || !(process.env.SMTP_PASS_2 || process.env.SMTP_PASS_SEC)) {'
);

content = content.replace(
  'host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST;',
  'host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC || process.env.SMTP_HOST;'
);

content = content.replace(
  'port = parseInt(process.env.SMTP_PORT_2 || process.env.SMTP_PORT || "587");',
  'port = parseInt(process.env.SMTP_PORT_2 || process.env.SMTP_PORT_SEC || process.env.SMTP_PORT || "587");'
);

content = content.replace(
  'secure = (process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE) === "true";',
  'secure = (process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE) === "true";'
);

content = content.replace(
  'user = process.env.SMTP_USER_2;',
  'user = process.env.SMTP_USER_2 || process.env.SMTP_USER_SEC;'
);

content = content.replace(
  'pass = process.env.SMTP_PASS_2;',
  'pass = process.env.SMTP_PASS_2 || process.env.SMTP_PASS_SEC;'
);

content = content.replace(
  'from = process.env.SMTP_FROM_2 || `"Unshaken Concert Roster" <${user}>`;',
  'from = process.env.SMTP_FROM_2 || process.env.SMTP_FROM_SEC || `"Unshaken Concert Roster" <${user}>`;'
);

fs.writeFileSync('server.ts', content);
console.log("Fixed secondary test logic");

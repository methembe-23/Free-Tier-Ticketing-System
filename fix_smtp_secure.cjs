const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

const resolveSecureHelper = `const resolveSecure = (secStr, port) => {
  if (secStr === "true") return true;
  if (secStr === "false") return false;
  return port === 465;
};`;

// Insert the helper at the top or inside the file.
// Let's replace the secure logic everywhere.

// 1. primary
content = content.replace(
  'secure: process.env.SMTP_SECURE === "true",',
  'secure: process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : parseInt(process.env.SMTP_PORT || "587") === 465,'
);

// 2. secondary
content = content.replace(
  'const secSecure = (process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE) === "true";',
  'const secSecureStr = process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2;\n      const secSecure = secSecureStr !== undefined ? secSecureStr === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : secPort === 465);'
);

// 3. tertiary
content = content.replace(
  'const tertSecure = (process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE) === "true";',
  'const tertSecureStr = process.env.SMTP_SECURE_3;\n          const tertSecure = tertSecureStr !== undefined ? tertSecureStr === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : tertPort === 465);'
);

// test email
content = content.replace(
  'secure = process.env.SMTP_SECURE === "true";',
  'secure = process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : port === 465;'
);

content = content.replace(
  'secure = (process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE) === "true";',
  'const secSecureStr2 = process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC;\n      secure = secSecureStr2 !== undefined ? secSecureStr2 === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : port === 465);'
);

content = content.replace(
  'secure = (process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE) === "true";',
  'const tertSecureStr2 = process.env.SMTP_SECURE_3;\n      secure = tertSecureStr2 !== undefined ? tertSecureStr2 === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : port === 465);'
);


fs.writeFileSync('server.ts', content);
console.log("Fixed secure flag logic");

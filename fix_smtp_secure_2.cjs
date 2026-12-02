const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

// For secondary:
content = content.replace(
  'const secSecureStr = process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2;\n      const secSecure = secSecureStr !== undefined ? secSecureStr === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : secPort === 465);',
  'const secSecureStr = process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2;\n      const secSecure = secSecureStr !== undefined ? secSecureStr === "true" : secPort === 465;'
);

content = content.replace(
  'const secSecureStr2 = process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC;\n      secure = secSecureStr2 !== undefined ? secSecureStr2 === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : port === 465);',
  'const secSecureStr2 = process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC;\n      secure = secSecureStr2 !== undefined ? secSecureStr2 === "true" : port === 465;'
);


// For tertiary:
content = content.replace(
  'const tertSecureStr = process.env.SMTP_SECURE_3;\n          const tertSecure = tertSecureStr !== undefined ? tertSecureStr === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : tertPort === 465);',
  'const tertSecureStr = process.env.SMTP_SECURE_3;\n          const tertSecure = tertSecureStr !== undefined ? tertSecureStr === "true" : tertPort === 465;'
);

content = content.replace(
  'const tertSecureStr2 = process.env.SMTP_SECURE_3;\n      secure = tertSecureStr2 !== undefined ? tertSecureStr2 === "true" : (process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === "true" : port === 465);',
  'const tertSecureStr2 = process.env.SMTP_SECURE_3;\n      secure = tertSecureStr2 !== undefined ? tertSecureStr2 === "true" : port === 465;'
);

fs.writeFileSync('server.ts', content);
console.log("Fixed secure flag logic 2");

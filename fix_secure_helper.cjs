const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

const helper = `function resolveSecure(secureEnv, port) {
  if (secureEnv === "true") return true;
  if (secureEnv === "false") return false;
  return port === 465;
}`;

if (!content.includes('function resolveSecure')) {
  content = content.replace('const app = express();', helper + '\n\nconst app = express();');
}

// primary
content = content.replace(
  /secure: process\.env\.SMTP_SECURE !== undefined \? process\.env\.SMTP_SECURE === "true" : parseInt\(process\.env\.SMTP_PORT \|\| "587"\) === 465,/g,
  'secure: resolveSecure(process.env.SMTP_SECURE, parseInt(process.env.SMTP_PORT || "587")),'
);

// secondary
content = content.replace(
  /const secSecureStr = process\.env\.SMTP_SECURE_SEC \|\| process\.env\.SMTP_SECURE_2;\n\s*const secSecure = secSecureStr !== undefined \? secSecureStr === "true" : secPort === 465;/g,
  'const secSecure = resolveSecure(process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE, secPort);'
);

// tertiary
content = content.replace(
  /const tertSecureStr = process\.env\.SMTP_SECURE_3;\n\s*const tertSecure = tertSecureStr !== undefined \? tertSecureStr === "true" : tertPort === 465;/g,
  'const tertSecure = resolveSecure(process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE, tertPort);'
);

// test email primary
content = content.replace(
  /secure = process\.env\.SMTP_SECURE !== undefined \? process\.env\.SMTP_SECURE === "true" : port === 465;/g,
  'secure = resolveSecure(process.env.SMTP_SECURE, port);'
);

// test email secondary
content = content.replace(
  /const secSecureStr2 = process\.env\.SMTP_SECURE_2 \|\| process\.env\.SMTP_SECURE_SEC;\n\s*secure = secSecureStr2 !== undefined \? secSecureStr2 === "true" : port === 465;/g,
  'secure = resolveSecure(process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE, port);'
);

// test email tertiary
content = content.replace(
  /const tertSecureStr2 = process\.env\.SMTP_SECURE_3;\n\s*secure = tertSecureStr2 !== undefined \? tertSecureStr2 === "true" : port === 465;/g,
  'secure = resolveSecure(process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE, port);'
);

fs.writeFileSync('server.ts', content);
console.log("Helper applied");

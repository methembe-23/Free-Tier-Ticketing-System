const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

// Fix resolveSecure
const newResolveSecure = `function resolveSecure(secureEnv, port) {
  if (port === 587) return false;
  if (port === 465) return true;
  if (secureEnv === "true") return true;
  if (secureEnv === "false") return false;
  return port === 465;
}`;
content = content.replace(/function resolveSecure\(secureEnv, port\) \{[\s\S]*?\}/, newResolveSecure);

// Fix smt.gmail.com typo
content = content.replace(
  'host: process.env.SMTP_HOST,',
  'host: process.env.SMTP_HOST === "smt.gmail.com" ? "smtp.gmail.com" : process.env.SMTP_HOST,'
);

content = content.replace(
  'const secHost = process.env.SMTP_HOST_SEC || process.env.SMTP_HOST_2 || process.env.SMTP_HOST;',
  'let secHost = process.env.SMTP_HOST_SEC || process.env.SMTP_HOST_2 || process.env.SMTP_HOST;\n      if (secHost === "smt.gmail.com") secHost = "smtp.gmail.com";'
);

content = content.replace(
  'const tertHost = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;',
  'let tertHost = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;\n          if (tertHost === "smt.gmail.com") tertHost = "smtp.gmail.com";'
);

// For test-email api
content = content.replace(
  'host = process.env.SMTP_HOST;',
  'host = process.env.SMTP_HOST === "smt.gmail.com" ? "smtp.gmail.com" : process.env.SMTP_HOST;'
);

content = content.replace(
  'host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC || process.env.SMTP_HOST;',
  'host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC || process.env.SMTP_HOST;\n      if (host === "smt.gmail.com") host = "smtp.gmail.com";'
);

content = content.replace(
  'host = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;',
  'host = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;\n      if (host === "smt.gmail.com") host = "smtp.gmail.com";'
);


fs.writeFileSync('server.ts', content);
console.log("Fixed typos and secure port issues");

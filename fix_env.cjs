const fs = require('fs');
let content = fs.readFileSync('.env.example', 'utf-8');

if (!content.includes('SMTP_HOST_3')) {
  content += `\n# Optional Tertiary/Third-fallback SMTP Mail Server configuration.
# If both primary and secondary SMTP servers reach their limits or fail, mails fall back to this sender.
SMTP_HOST_3=
SMTP_PORT_3=
SMTP_USER_3=
SMTP_PASS_3=
SMTP_SECURE_3=
SMTP_FROM_3=\n`;
  fs.writeFileSync('.env.example', content);
  console.log("Updated .env.example");
}

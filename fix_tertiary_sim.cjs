const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

// 1. Add variable to simulate stress
content = content.replace(
  'let secondarySmtpCount = 0;',
  'let secondarySmtpCount = 0;\n    let tertiarySmtpCount = 0;'
);

// 2. Add tertiary quota
content = content.replace(
  'const secondarySmtpQuota = Math.floor(testCount * 0.70) || 1200; // Quota threshold of failover SMTP account',
  'const secondarySmtpQuota = Math.floor(testCount * 0.70) || 1200; // Quota threshold of failover SMTP account\n    const tertiarySmtpQuota = Math.floor(testCount * 0.95) || 2000; // Quota threshold of tertiary SMTP account'
);

// 3. Add tertiary check
const fallbackBlock = `        if (secondarySmtpCount < secondarySmtpQuota) {
          secondarySmtpCount++;
          emailSuccess = true;
          usedFailover = true;
          if (secondarySmtpCount === 1) {
            addEvent("smtp_fallback", "⚠️ Primary SMTP daily limit reached (550: Quota exceeded). Dynamic failover activated - routing tickets to secondary SMTP router.");
          }
        } else if (tertiarySmtpCount < tertiarySmtpQuota) {
          tertiarySmtpCount++;
          emailSuccess = true;
          usedFailover = true;
          if (tertiarySmtpCount === 1) {
            addEvent("smtp_fallback_3", "⚠️ Secondary SMTP limit reached. Critical dynamic failover activated - routing to tertiary SMTP router.");
          }
        } else {
          emailFailureCount++;
          // Both email systems failed to send!
          if (emailFailureCount === 1) {
            addEvent("smtp_critical", "❌ CRITICAL: Primary, secondary, and tertiary SMTP mail services have exhausted their limits. Mail delivery failed.");
          }`;

content = content.replace(
  `        if (secondarySmtpCount < secondarySmtpQuota) {
          secondarySmtpCount++;
          emailSuccess = true;
          usedFailover = true;
          if (secondarySmtpCount === 1) {
            addEvent("smtp_fallback", "⚠️ Primary SMTP daily limit reached (550: Quota exceeded). Dynamic failover activated - routing tickets to secondary SMTP router.");
          }
        } else {
          emailFailureCount++;
          // Both email systems failed to send!
          if (emailFailureCount === 1) {
            addEvent("smtp_critical", "❌ CRITICAL: Both primary and secondary SMTP mail services have exhausted their limits. Mail delivery failed.");
          }`,
  fallbackBlock
);

// 4. Return in response
content = content.replace(
  'secondarySmtpCount,',
  'secondarySmtpCount,\n        tertiarySmtpCount,'
);

fs.writeFileSync('server.ts', content);
console.log("Updated stress simulation for tertiary email.");

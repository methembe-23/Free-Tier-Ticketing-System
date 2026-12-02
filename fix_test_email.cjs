const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

const replacement = `app.post("/api/test-email", async (req, res) => {
  try {
    const { email, target } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const targetSmtp = target || 'primary';
    
    let host, port, secure, user, pass, from;

    if (targetSmtp === 'primary') {
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return res.status(500).json({ error: "Primary SMTP credentials are not fully configured." });
      }
      host = process.env.SMTP_HOST;
      port = parseInt(process.env.SMTP_PORT || "587");
      secure = process.env.SMTP_SECURE === "true";
      user = process.env.SMTP_USER;
      pass = process.env.SMTP_PASS;
      from = process.env.SMTP_FROM || \`"Unshaken Concert Roster" <\${user}>\`;
    } else if (targetSmtp === 'secondary') {
      if (!process.env.SMTP_HOST_2 || !process.env.SMTP_USER_2 || !process.env.SMTP_PASS_2) {
        return res.status(500).json({ error: "Secondary SMTP credentials are not configured." });
      }
      host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST;
      port = parseInt(process.env.SMTP_PORT_2 || process.env.SMTP_PORT || "587");
      secure = (process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE) === "true";
      user = process.env.SMTP_USER_2;
      pass = process.env.SMTP_PASS_2;
      from = process.env.SMTP_FROM_2 || \`"Unshaken Concert Roster" <\${user}>\`;
    } else if (targetSmtp === 'tertiary') {
      if (!process.env.SMTP_USER_3 || !process.env.SMTP_PASS_3) {
        return res.status(500).json({ error: "Tertiary SMTP credentials are not configured." });
      }
      host = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;
      port = parseInt(process.env.SMTP_PORT_3 || process.env.SMTP_PORT || "587");
      secure = (process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE) === "true";
      user = process.env.SMTP_USER_3;
      pass = process.env.SMTP_PASS_3;
      from = process.env.SMTP_FROM_3 || \`"Unshaken Concert Roster" <\${user}>\`;
    } else {
      return res.status(400).json({ error: "Invalid target SMTP specified." });
    }

    const testLink = process.env.APP_URL ? \`\${process.env.APP_URL}/api/confirm?id=test-123\` : \`https://\${req.get('host')}/api/confirm?id=test-123\`;
    
    const transporter = require("nodemailer").createTransport({
      host, port, secure,
      auth: { user, pass }
    });
    
    const htmlContent = \`
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #000; padding: 20px; text-align: center;">
          <h2 style="color: #be752a; margin: 0; letter-spacing: 2px; text-transform: uppercase;">Unshaken SMTP Test</h2>
        </div>
        <div style="padding: 30px; background-color: #f9f9f9; color: #333;">
          <p>Hello System Administrator,</p>
          <p>This is a test email dispatched via the <strong>\${targetSmtp.toUpperCase()}</strong> SMTP server.</p>
          <p>If you are receiving this, the configuration is working correctly.</p>
          <p style="margin-top: 30px; font-size: 12px; color: #999;">Sent dynamically by Unshaken Mailer System.</p>
        </div>
      </div>
    \`;

    await transporter.sendMail({
      from,
      to: email,
      subject: \`Unshaken SMTP Test (\${targetSmtp.toUpperCase()})\`,
      html: htmlContent
    });

    res.json({ success: true, message: \`Test email dispatched successfully using \${targetSmtp} settings.\` });
  } catch (error: any) {
    console.error("Test email failed to send:", error);
    res.status(500).json({ error: "Delivery failed: " + (error.message || "Unknown error") });
  }
});`;

const regex = /app\.post\("\/api\/test-email", async \(req, res\) => \{[\s\S]*?res\.status\(500\)\.json\(\{ error: "Delivery failed: " \+ \(error\.message \|\| "Unknown error"\) \}\);\n  \}\n\}\);/;
content = content.replace(regex, replacement);

fs.writeFileSync('server.ts', content);
console.log("Updated test email");

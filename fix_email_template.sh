#!/bin/bash

cat << 'EMAILEOF' > new_email_html.ts
    html: `
      <!DOCTYPE html>
      <html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="x-apple-disable-message-reformatting">
        <meta name="color-scheme" content="light">
        <meta name="supported-color-schemes" content="light">
        <title>Thank You for Worshiping With Us!</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,600&family=Inter:wght@400;500;700;900&display=swap');
          body, p, h1, h2, h3, h4, h5, h6 { margin: 0; padding: 0; }
          body { font-family: 'Inter', Arial, sans-serif; background-color: #f1f5f9; color: #0f172a; }
          table { border-spacing: 0; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
          td { padding: 0; }
          img { border: 0; }
        </style>
      </head>
      <body width="100%" style="margin: 0; padding: 0 !important; mso-line-height-rule: exactly; background-color: #f1f5f9; font-family: 'Inter', Arial, sans-serif; color: #0f172a;">
        <center role="article" aria-roledescription="email" lang="en" style="width: 100%; background-color: #f1f5f9; padding: 40px 0;">
          <!--[if mso | IE]>
          <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9;">
          <tr>
          <td>
          <![endif]-->
          
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
            <!-- Content Area -->
            <div style="padding: 40px 30px 20px 30px;">
              <!-- Logo and Title -->
              <div style="text-align: center; margin-bottom: 30px;">
                <img src="${logoUrl}" alt="Unshaken Logo" width="80" height="80" style="display: block; margin: 0 auto 15px auto; border-radius: 50%;" />
                <h1 style="font-family: 'Playfair Display', serif; font-size: 24px; color: #b45309; margin-bottom: 10px; font-weight: 600;">Thank You for Worshiping With Us! 🙌</h1>
                <h2 style="font-family: 'Cinzel', serif; font-size: 16px; color: #475569; margin-bottom: 0; letter-spacing: 1px;">Unshaken Music Ministry</h2>
              </div>

              <!-- Message -->
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 25px; margin-bottom: 20px;">
                <p style="font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.6; color: #334155; margin-bottom: 20px;">Dear ${firstName} ${lastName},</p>
                <p style="font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.6; color: #334155; margin-bottom: 20px;">Thank you so much for joining us and being a part of an unforgettable experience! Your presence made our live symphonic praise fellowship truly special.</p>
                <p style="font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.6; color: #334155; margin-bottom: 20px;">As we continue in ministry, anchored on the Rock, we are deeply grateful to have shared this milestone with you. We pray that you were blessed, uplifted, and renewed.</p>
                <p style="font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.6; color: #334155; margin-bottom: 20px;">Stay connected with us for future events and worship gatherings!</p>
                <p style="font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.6; color: #b45309; margin-top: 30px;">Warm regards in Christ,<br><strong style="font-family: 'Cinzel', serif; font-size: 18px; margin-top: 10px; display: inline-block;">Unshaken Music Ministry</strong></p>
              </div>
            </div>

            <!-- Choir Photo -->
            <div style="background-color: #f8fafc; text-align: center; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
              <img src="${imageUrl}" alt="Unshaken 30th Anniversary Concert" style="width: 100%; max-width: 600px; height: auto; display: block;" />
            </div>

            <div style="padding: 20px 30px;">
              <!-- Footer -->
              <div style="text-align: center;">
                <p style="font-family: 'Inter', sans-serif; font-size: 12px; color: #64748b; margin-bottom: 10px;">1996 - 2026 • 30 Years Of Uninterrupted Praise</p>
              </div>
            </div>
          </div>
          
          <!--[if mso | IE]>
          </td>
          </tr>
          </table>
          <![endif]-->
        </center>
      </body>
      </html>
    `
EMAILEOF

sed -i '2034,2089c\
// REPLACED BLOCK\
' server.ts

sed -i '/\/\/ REPLACED BLOCK/r new_email_html.ts' server.ts
sed -i '/\/\/ REPLACED BLOCK/d' server.ts

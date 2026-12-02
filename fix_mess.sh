#!/bin/bash
sed -i '166,211d' server.ts
cat << 'HTMLEOF' > temp_email_end.html
                    </div>
                    
                    <div style="text-align: center; margin-top: 30px; margin-bottom: 20px;">
                      <p style="font-family: 'Inter', sans-serif; font-size: 11px; color: #475569; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 1px;">Connect With Us</p>
                      <div style="display: block; text-align: center;">
                        <a href="https://instagram.com/unshaken_music_ministry" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/instagram.svg" alt="Instagram" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://facebook.com/share/15yN4bWthe/?mibextid=wwXIfr" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/facebook.svg" alt="Facebook" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://whatsapp.com/channel/0029VaDfn22Bfxo6EjT0mh3V" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/whatsapp.svg" alt="WhatsApp" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://threads.net/@unshaken_music_ministry" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/threads.svg" alt="Threads" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://open.spotify.com/artist/0g3LQRAS47y3agD3DL2SaF?si=hhZJUuodS2K4aOXSJLQvIg" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/spotify.svg" alt="Spotify" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://music.apple.com/zw/artist/unshaken-music-ministry/1742120302" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/applemusic.svg" alt="Apple Music" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                        <a href="https://www.youtube.com/@unshakenmusicministry" style="display: inline-block; margin: 0 4px 8px 0; text-decoration: none;">
                          <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/youtube.svg" alt="YouTube" width="20" height="20" style="background-color: #f1f5f9; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; display: block;" />
                        </a>
                      </div>
                    </div>
                    
                    <div class="sub-text" style="margin-top: 25px; border-top: 1px dashed #be752a; text-align: center; color: #4a4a4a; font-size: 11px; padding-top: 20px; font-weight: 500;">
                      1 Pass = 1 Person Admission | Venue: 7 Arts Theatre | Harare, Zimbabwe | #ROADTO30
                      <br/><br/>
                      <span style="font-size: 9px;">You are receiving this email because you requested a ticket. If you did not request this, please ignore and delete this email.</span>
                    </div>
                  </td>
                </tr>
              </table>
              <!--[if mso]>
              </td></tr></table>
              <![endif]-->
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };
HTMLEOF
sed -i '165r temp_email_end.html' server.ts

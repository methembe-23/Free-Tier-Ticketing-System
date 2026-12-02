#!/bin/bash
sed -i '2116d' server.ts
cat << 'HTMLEOF' > thank_you_socials.html
            <div style="padding: 20px 30px;">
              <div style="text-align: center; margin-top: 10px; margin-bottom: 25px;">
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

HTMLEOF
sed -i '2115r thank_you_socials.html' server.ts

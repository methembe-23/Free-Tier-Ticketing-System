const fs = require('fs');
const css = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap');
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

@theme {
  --font-serif: "Cinzel", Georgia, serif;
  --font-sans: "Inter", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  
  --color-gold-50: #fbf7ee;
  --color-gold-100: #f4ebd2;
  --color-gold-200: #ebd3a1;
  --color-gold-300: #deae64;
  --color-gold-400: #d0903c;
  --color-gold-500: #be752a;
  --color-gold-600: #a15822;
  --color-gold-700: #81401d;
  --color-gold-800: #65321b;
  --color-gold-900: #512718;
  --color-gold-950: #2d130a;
  
  --color-slate-950: #020617;
}

/* Custom Gold Metallic Text and Glows */
@utility text-metallic {
  background: linear-gradient(135deg, #f3e7c4 0%, #deae64 40%, #b87a2c 70%, #f4ebd2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
}

@utility text-metallic-light {
  background: linear-gradient(135deg, #81401d 0%, #a15822 40%, #be752a 70%, #512718 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

@utility text-glass-gradient {
  background: linear-gradient(135deg, #deae64 0%, #a78bfa 50%, #f472b6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

@utility bg-glass-card-dark {
  background-color: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

@utility bg-glass-card-light {
  background-color: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(222, 174, 100, 0.15);
}

/* Custom background animation for glowing embers */
@keyframes float {
  0% {
    transform: translateY(100vh) translateX(0) scale(1);
    opacity: 0;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    transform: translateY(-10vh) translateX(50px) scale(0.5);
    opacity: 0;
  }
}

@keyframes glitter {
  0%, 100% {
    opacity: 0.3;
    transform: scale(0.8);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}

.glow-ember {
  position: absolute;
  bottom: 0;
  background: radial-gradient(circle, rgba(255,215,0,0.9) 0%, rgba(218,165,32,0.4) 40%, rgba(190,117,42,0) 70%);
  border-radius: 50%;
  pointer-events: none;
  box-shadow: 0 0 10px rgba(255,215,0,0.5), 0 0 20px rgba(218,165,32,0.3);
}

.glitter-star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 0 4px #fff, 0 0 8px #f4ebd2, 0 0 12px #deae64;
  animation: glitter 3s infinite ease-in-out;
}

@media print {
  @page {
    margin: 0;
  }
  .hide-print {
     display: none !important;
  }
  html, body {
    height: 100vh;
    overflow: hidden;
    margin: 0;
    padding: 0;
    background-color: #0c0703 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body * {
    visibility: hidden;
  }
  #unshaken-concert-print-pass, #unshaken-concert-print-pass * {
    visibility: visible;
  }
  #unshaken-admin-print-view, #unshaken-admin-print-view * {
    visibility: visible;
  }
  #unshaken-concert-print-pass {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) scale(1.15) !important;
    width: 90%;
    max-width: 650px;
    margin: 0;
    box-shadow: none !important;
    border: 3px dashed #be752a !important;
  }
}

html, body {
  background-color: #070302; /* matching the dark background */
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  50% { transform: translateX(5px); }
  75% { transform: translateX(-5px); }
}
@utility animate-shake {
  animation: shake 0.4s ease-in-out;
}
`;
fs.writeFileSync('src/index.css', css);

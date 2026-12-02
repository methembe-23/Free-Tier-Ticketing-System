const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetContent = `  const generateReportPdf = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(22);
    doc.setTextColor(190, 117, 42); // Gold-ish color for U30
    doc.text("U30", 14, 22);
    
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text("| Post-Event System Report", 30, 22);`;

const replacementContent = `  const generateReportPdf = async () => {
    const doc = new jsPDF();
    
    // Load Logo
    const img = new Image();
    img.src = '/U30-4.png';
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });

    // Title
    try {
      doc.addImage(img, 'PNG', 14, 10, 20, 20);
    } catch(e) {}
    doc.setFontSize(22);
    doc.setTextColor(190, 117, 42); // Gold-ish color for U30
    doc.text("U30", 38, 22);
    
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text("| Post-Event System Report", 54, 22);`;

content = content.replace(targetContent, replacementContent);
fs.writeFileSync('src/App.tsx', content);

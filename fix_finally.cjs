const fs = require('fs');

let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// For generateReportPdf
const oldCode1 = `      const pageNumStr = \`Page \${i} of \${totalPages}\`;
      doc.text(pageNumStr, 195 - doc.getTextWidth(pageNumStr), 287);
    }

    doc.save("Unshaken_PostEvent_Report.pdf");
  };`;

const newCode1 = `      const pageNumStr = \`Page \${i} of \${totalPages}\`;
      doc.text(pageNumStr, 195 - doc.getTextWidth(pageNumStr), 287);
    }
    try {
      doc.save("Unshaken_PostEvent_Report.pdf");
      showToast("Post-Event Report downloaded successfully.", "success");
    } catch (e) {
      console.error(e);
      showToast("Failed to compile Post-Event PDF.", "error");
    } finally {
      setIsExportingPDF(false);
    }
  };`;

appCode = appCode.replace(oldCode1, newCode1);
fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated generateReportPdf to have finally block");

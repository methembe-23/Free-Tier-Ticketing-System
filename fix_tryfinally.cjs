const fs = require('fs');
let appCode = fs.readFileSync('src/App.tsx', 'utf8');

// For generateReportPdf
const genReportStart = appCode.indexOf('const generateReportPdf = async () => {');
const genReportEnd = appCode.indexOf('const exportNoShowsCSV = () => {');
if (genReportStart !== -1 && genReportEnd !== -1) {
  let funcBody = appCode.substring(genReportStart, genReportEnd);
  
  // Find where the doc = new jsPDF() is, and wrap from there to the end.
  const docStart = funcBody.indexOf('const doc = new jsPDF();');
  if (docStart !== -1) {
    let beforeDoc = funcBody.substring(0, docStart);
    let afterDoc = funcBody.substring(docStart);
    
    // We already have a try/catch at the end
    const docSaveStart = afterDoc.lastIndexOf('try {');
    if (docSaveStart !== -1) {
      // we remove the last try/catch and wrap the whole thing
      let mainBody = afterDoc.substring(0, docSaveStart);
      let endPart = `
    doc.save("Unshaken_PostEvent_Report.pdf");
    showToast("Post-Event Report downloaded successfully.", "success");
  } catch (e) {
    console.error(e);
    showToast("Failed to compile Post-Event PDF.", "error");
  } finally {
    setIsExportingPDF(false);
  }
};
  `;
      funcBody = beforeDoc + 'try {\n' + mainBody + endPart;
      appCode = appCode.substring(0, genReportStart) + funcBody + appCode.substring(genReportEnd);
    }
  }
}

// For handleExportPDF
const handleExportStart = appCode.indexOf('const handleExportPDF = async () => {');
const handleExportEnd = appCode.indexOf('const handleBulkPrint = async () => {');
if (handleExportStart !== -1 && handleExportEnd !== -1) {
  let funcBody = appCode.substring(handleExportStart, handleExportEnd);
  const docStart = funcBody.indexOf('const doc = new jsPDF();');
  if (docStart !== -1) {
    let beforeDoc = funcBody.substring(0, docStart);
    let afterDoc = funcBody.substring(docStart);
    
    // We already have a try/catch at the end
    const docSaveStart = afterDoc.lastIndexOf('try {');
    if (docSaveStart !== -1) {
      let mainBody = afterDoc.substring(0, docSaveStart);
      let endPart = `
    doc.save("Unshaken_Live_Analytics_Report.pdf");
    showToast("Premium analytics report downloaded successfully.", "success");
  } catch (e) {
    console.error(e);
    showToast("Failed to compile analytics PDF.", "error");
  } finally {
    setIsExportingPDF(false);
  }
};
  `;
      funcBody = beforeDoc + 'try {\n' + mainBody + endPart;
      appCode = appCode.substring(0, handleExportStart) + funcBody + appCode.substring(handleExportEnd);
    }
  }
}

fs.writeFileSync('src/App.tsx', appCode);
console.log("Updated both to try/finally wrapper");

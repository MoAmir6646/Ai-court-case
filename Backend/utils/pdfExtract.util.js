const pdfParse = require('pdf-parse');

const extractTextFromPDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text.trim();
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    return '';
  }
};

module.exports = { extractTextFromPDF };
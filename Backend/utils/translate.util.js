const translate = require('google-translate-api-x');

const translateText = async (text, targetLang) => {
  try {
    if (!text || !text.trim()) return '';
    const result = await translate(text, { to: targetLang });
    return result.text;
  } catch (error) {
    console.error('Translation Error:', error.message);
    throw new Error('Translation failed');
  }
};

module.exports = { translateText };
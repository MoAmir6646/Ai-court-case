const translate = require('google-translate-api-x');

// 🔒 Ye file ek "single point of control" hai translation ke liye.
// Poora app sirf translateText(text, lang) ko call karta hai —
// kal agar koi provider tootे, sirf yahi file update karni hai, kahin aur nahi.

// Primary: google-translate-api-x (free, unofficial — kabhi break ho sakti hai)
async function tryPrimaryProvider(text, targetLang) {
  const result = await translate(text, { to: targetLang });
  return result.text;
}

// Fallback: MyMemory API — free, official public API, no key required
// (agar primary provider fail ho jaye, isse try karenge)
async function tryFallbackProvider(text, targetLang) {
  const fetch = (await import('node-fetch')).default;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data?.responseData?.translatedText) {
    throw new Error('Fallback provider returned no translation');
  }

  return data.responseData.translatedText;
}

const translateText = async (text, targetLang) => {
  if (!text || !text.trim()) return '';

  // Step 1: Primary provider try karo
  try {
    return await tryPrimaryProvider(text, targetLang);
  } catch (primaryError) {
    console.error('⚠️ Primary translation provider failed:', primaryError.message);
  }

  // Step 2: Primary fail ho gaya — fallback provider try karo
  try {
    return await tryFallbackProvider(text, targetLang);
  } catch (fallbackError) {
    console.error('⚠️ Fallback translation provider also failed:', fallbackError.message);
  }

  // Step 3: Dono fail — crash mat karo, original text hi wapas de do
  // (user ko translation nahi milega, lekin app kaam karti rahegi)
  console.error('❌ All translation providers failed — returning original text');
  return text;
};

module.exports = { translateText };
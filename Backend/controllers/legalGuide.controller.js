const { LegalGuide } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { generateLegalGuide } = require('../utils/ai.util');
const { translateText } = require('../utils/translate.util');

const CATEGORIES = [
  'criminal', 'civil', 'family', 'corporate',
  'property', 'tax', 'constitutional', 'labor',
  'ipr', 'environmental', 'cyber', 'banking', 'other'
];

// @desc    List all available categories
// @route   GET /api/v1/legal-guide/categories
// @access  Public
const getCategories = catchAsync(async (req, res, next) => {
  apiResponse(res, 200, 'Categories fetched', { categories: CATEGORIES });
});

// 🔥 NEW: poori guide ko target language me translate karo
const translateGuideContent = async (guide, lang) => {
  const [overview, commonScenarios, generalRights, typicalProcess, applicableLaws, faqs] = await Promise.all([
    translateText(guide.overview, lang),
    Promise.all((guide.commonScenarios || []).map((s) => translateText(s, lang))),
    Promise.all((guide.generalRights || []).map((r) => translateText(r, lang))),
    Promise.all((guide.typicalProcess || []).map((p) => translateText(p, lang))),
    Promise.all((guide.applicableLaws || []).map(async (law) => ({
      act: law.act,
      section: law.section,
      description: await translateText(law.description, lang),
    }))),
    Promise.all((guide.faqs || []).map(async (f) => ({
      question: await translateText(f.question, lang),
      answer: await translateText(f.answer, lang),
    }))),
  ]);

  return { overview, commonScenarios, generalRights, typicalProcess, applicableLaws, faqs };
};

// @desc    Get (or generate + cache) a legal guide for a category, optionally translated
// @route   GET /api/v1/legal-guide/:category?lang=hi
// @access  Public
const getGuideByCategory = catchAsync(async (req, res, next) => {
  const { category } = req.params;
  const { lang } = req.query;

  if (!CATEGORIES.includes(category)) {
    return next(new AppError('Invalid category', 400));
  }

  // 🔥 Pehle cache check karo (English base guide)
  let guide = await LegalGuide.findOne({ category });

  if (!guide) {
    const generated = await generateLegalGuide(category);
    guide = await LegalGuide.create({ category, ...generated });
  }

  // Language nahi maanga, ya English maanga — as-is return karo
  if (!lang || lang === 'en') {
    return apiResponse(res, 200, 'Legal guide fetched', { guide });
  }

  // 🔥 Translation cache check karo
  if (guide.translations && guide.translations[lang]) {
    const translatedGuide = { ...guide.toObject(), ...guide.translations[lang] };
    return apiResponse(res, 200, 'Legal guide fetched', { guide: translatedGuide });
  }

  // 🔥 Translate karo aur cache me save karo
  const translated = await translateGuideContent(guide, lang);

  guide.translations = { ...(guide.translations || {}), [lang]: translated };
  guide.markModified('translations');
  await guide.save();

  const translatedGuide = { ...guide.toObject(), ...translated };
  apiResponse(res, 200, 'Legal guide fetched', { guide: translatedGuide });
});

module.exports = { getCategories, getGuideByCategory };
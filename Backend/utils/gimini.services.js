const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get legal guide for a category
const getLegalGuide = async (category) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
      You are a legal expert. Create a comprehensive legal guide for the category: "${category}".

      Format the response as JSON with the following structure:
      {
        "title": "Category Name Law Guide",
        "overview": "Brief overview of this area of law",
        "sections": [
          {
            "title": "Key Law/Section",
            "description": "Explanation of the law",
            "examples": ["Example 1", "Example 2"]
          }
        ],
        "procedure": "Step by step legal procedure",
        "commonQuestions": [
          {
            "question": "Frequently asked question",
            "answer": "Answer to the question"
          }
        ]
      }

      Make it informative, accurate, and easy to understand. Focus on Indian law.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean and parse JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return JSON.parse(text);
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw new Error('Failed to generate legal guide');
  }
};

// Get legal guide for a specific section
const getSectionGuide = async (section) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
      You are a legal expert. Explain the Indian legal section "${section}" in simple terms.

      Format the response as JSON:
      {
        "section": "${section}",
        "title": "Title of the section",
        "explanation": "Simple explanation of the section",
        "punishment": "Punishment if any",
        "relatedSections": ["Related section 1", "Related section 2"],
        "examples": ["Example scenario 1", "Example scenario 2"]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return JSON.parse(text);
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw new Error('Failed to generate section guide');
  }
};

module.exports = { getLegalGuide, getSectionGuide };
const { OpenAI } = require('openai');
const { fetchNewsForQuery } = require('./news.service');
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

const AI_MODEL = 'llama-3.3-70b-versatile';

const analyzeCase = async (caseText) => {
  try {
    const prompt = `You are an expert Indian legal AI assistant. Analyze the following case and provide a detailed response in JSON format:

Case Details: ${caseText}

Please provide:
1. A concise summary of the case
2. Key legal issues involved
3. Relevant Indian laws and sections (IPC, CrPC, specific acts)
4. Similar case precedents with citations
5. Risk assessment (score 0-100 with explanation)
6. Suggested next steps for the client
7. Recommended lawyer specialization

Respond ONLY in valid JSON format with this structure:
{
  "summary": "...",
  "keyIssues": ["...", "..."],
  "relevantLaws": [{"act": "...", "section": "...", "description": "..."}],
  "similarCases": [{"title": "...", "citation": "...", "summary": "...", "relevanceScore": 0-100}],
  "riskAssessment": {"score": 0-100, "factors": ["..."], "recommendation": "..."},
  "suggestedNextSteps": ["...", "..."],
  "recommendedSpecialization": "..."
}`;

    const response = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 2500
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;

    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI Analysis Error:', error.message);
    throw new Error('Failed to analyze case with AI');
  }
};

const researchAssist = async (query, caseContext) => {
  try {
    const newsArticles = await fetchNewsForQuery(query);

    const newsBlock = newsArticles.length > 0
      ? newsArticles.map((a, i) => `[Article ${i + 1}] ${a.title}\nSource: ${a.source}\n${a.description}`).join('\n\n')
      : 'No related news articles found.';

    const prompt = `You are an expert Indian legal research assistant helping a lawyer.

${caseContext ? `Case Context: ${caseContext}\n\n` : ''}Lawyer's Query: ${query}

Below are recent news articles related to this query. Base your response primarily on these articles — do not invent case citations or fabricate specific judgments not mentioned below.

NEWS ARTICLES:
${newsBlock}

Provide a helpful, professional response that:
1. Synthesizes what these articles indicate about the current legal/regulatory landscape
2. Notes any relevant Indian laws/sections mentioned or clearly applicable (only well-established ones)
3. Flags what the lawyer should verify independently

Respond in JSON format:
{
  "response": "your synthesized answer (200-300 words)",
  "applicableLaws": [{"act": "...", "section": "...", "description": "..."}],
  "verifyIndependently": ["point 1", "point 2"]
}

If the articles don't provide enough substance, say so honestly in the response field instead of padding with generic content.`;

    const response = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1200
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;

    const result = JSON.parse(jsonStr);
    result.sourceArticles = newsArticles; // transparency ke liye original articles bhi bhejo
    return result;
  } catch (error) {
    console.error('AI Research Error:', error.message);
    throw new Error('Failed to get AI research assistance');
  }
};

const summarizeDocument = async (text, fileName) => {
  try {
    const prompt = `Summarize the following legal document in 3-4 concise sentences for a lawyer's quick reference. Focus on key facts, dates, parties involved, and the document's purpose. Do not add information not present in the text.

Document name: ${fileName}
Content:
${text.slice(0, 6000)}

Respond with plain text only — no JSON, no markdown headers, no bullet points.`;

    const response = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 300
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Document Summarization Error:', error.message);
    throw new Error('Failed to summarize document');
  }
};
const generateLegalGuide = async (category) => {
  try {
    const prompt = `You are an expert on Indian law. Generate a general educational guide for a layperson about "${category}" legal matters in India.

This is NOT for a specific case — it's general public education so someone unfamiliar with law can understand what this category of legal issue typically involves.

Respond ONLY in valid JSON format with this structure:
{
  "overview": "2-3 sentence plain-language explanation of what '${category}' cases typically involve",
  "commonScenarios": ["scenario 1", "scenario 2", "scenario 3", "scenario 4"],
  "applicableLaws": [{"act": "...", "section": "...", "description": "plain language explanation"}],
  "generalRights": ["right/protection 1", "right/protection 2", "right/protection 3"],
  "typicalProcess": ["step 1", "step 2", "step 3", "step 4"],
  "faqs": [{"question": "...", "answer": "..."}]
}

Include 4-6 applicableLaws (most commonly relevant IPC/BNS sections or specific Acts), 3-4 generalRights, 4-5 typicalProcess steps, and 3-4 faqs. Keep language simple, avoid jargon, and always note this is general information, not legal advice.`;

    const response = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1800
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;

    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Legal Guide Generation Error:', error.message);
    throw new Error('Failed to generate legal guide');
  }
};

module.exports = { analyzeCase, researchAssist, summarizeDocument, generateLegalGuide };





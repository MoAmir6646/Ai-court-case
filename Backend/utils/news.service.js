const axios = require('axios');

const NEWS_API_URL = 'https://newsapi.org/v2/everything';

const categoryKeywords = {
  criminal: 'IPC OR crime OR court',
  civil: 'civil suit OR court case',
  family: 'family court OR divorce',
  corporate: 'corporate law OR company case',
  property: 'property dispute OR land case',
  tax: 'tax law OR income tax case',
  labor: 'labor law OR employment case',
  cyber: 'cyber crime OR IT act',
};

// Case ke title/category ke hisaab se news fetch karo (case analysis ke liye)
const fetchRawNews = async (query, category) => {
  try {
    const searchQuery = `${query.slice(0, 100)} India ${categoryKeywords[category] || 'law court'}`;

    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: searchQuery,
        language: 'en',
        sortBy: 'relevancy',
        pageSize: 5,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    return response.data.articles
      .filter(a => a.title && a.description)
      .map(article => ({
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source.name,
        publishedAt: article.publishedAt,
        image: article.urlToImage
      }));
  } catch (error) {
    console.error('News API Error:', error.message);
    return [];
  }
};

// Fetched news ko AI se briefing mein summarize karo (case analysis ke liye)
const summarizeNewsForLawyer = async (articles, caseTitle, caseCategory) => {
  const { OpenAI } = require('openai');
  const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1'
  });
  const AI_MODEL = 'llama-3.3-70b-versatile';

  if (articles.length === 0) {
    return {
      briefing: 'Is case type ke liye abhi koi relevant news article nahi mila.',
      keyTakeaways: [],
      articles: []
    };
  }

  try {
    const articlesText = articles
      .map((a, i) => `[Article ${i + 1}] ${a.title}\nSource: ${a.source}\nSummary: ${a.description}`)
      .join('\n\n');

    const prompt = `You are assisting a lawyer preparing for a "${caseCategory}" case titled "${caseTitle}".

Below are news article snippets related to this legal topic. Write a brief, professional briefing note (150-200 words) for the lawyer that:
- Summarizes what these articles collectively indicate about the current legal/regulatory landscape on this topic
- Highlights any recent trends, judgments mentioned in passing, or policy changes referenced
- Does NOT invent facts beyond what's in the articles — only synthesize what's actually written below

ARTICLES:
${articlesText}

Respond in JSON format:
{
  "briefing": "your synthesized summary here",
  "keyTakeaways": ["point 1", "point 2", "point 3"]
}

If the articles don't contain enough substantive legal information to write a meaningful briefing, say so honestly in the briefing field instead of padding with generic content.`;

    const response = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 600
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);

    return {
      briefing: parsed.briefing,
      keyTakeaways: parsed.keyTakeaways || [],
      articles
    };
  } catch (error) {
    console.error('News Summarization Error:', error.message);
    return {
      briefing: 'Summary generate nahi ho paya — neeche original articles dekh sakte hain.',
      keyTakeaways: [],
      articles
    };
  }
};

// Case analysis ke waqt call hota hai
const fetchRelatedNews = async (query, category, caseTitle) => {
  const rawArticles = await fetchRawNews(query, category);
  const summarized = await summarizeNewsForLawyer(rawArticles, caseTitle, category);
  return summarized;
};

// Research Assistant (lawyer ka free-text query) ke liye — seedha raw articles deta hai
const fetchNewsForQuery = async (query) => {
  try {
    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: `${query.slice(0, 100)} India law`,
        language: 'en',
        sortBy: 'relevancy',
        pageSize: 5,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    return response.data.articles
      .filter(a => a.title && a.description)
      .map(article => ({
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source.name,
        publishedAt: article.publishedAt
      }));
  } catch (error) {
    console.error('News API Error:', error.message);
    return [];
  }
};

module.exports = { fetchRelatedNews, fetchNewsForQuery };
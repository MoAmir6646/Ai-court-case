const express = require('express');
const router = express.Router();

// 🔥 Mock database of legal news/snippets (baad mein real DB se replace karenge)
const legalDatabase = [
  {
    id: 1,
    category: "criminal",
    title: "Supreme Court: Rape conviction can be based on sole testimony of victim",
    content: "The Supreme Court held that conviction in rape cases can be based on the sole testimony of the victim if it inspires confidence. No corroboration required.",
    source: "Supreme Court Judgment 2024",
    date: "2024-03-15"
  },
  {
    id: 2,
    category: "criminal",
    title: "High Court: Bail granted in cheating case due to lack of evidence",
    content: "Delhi High Court granted bail in a cheating case observing that no prima facie evidence was found against the accused.",
    source: "Delhi High Court",
    date: "2024-03-10"
  },
  {
    id: 3,
    category: "civil",
    title: "Supreme Court: Landmark judgment on property disputes",
    content: "Supreme Court ruled that adverse possession claims must be backed by clear evidence of continuous possession for 12 years.",
    source: "Supreme Court Judgment 2024",
    date: "2024-03-05"
  },
  {
    id: 4,
    category: "family",
    title: "Family Court: New guidelines for child custody",
    content: "Family courts to prioritize child's welfare over parental rights in custody disputes. New guidelines issued by the Supreme Court.",
    source: "Supreme Court Guidelines",
    date: "2024-02-28"
  },
  {
    id: 5,
    category: "criminal",
    title: "Latest: Amendment in IPC Section 375 (Rape)",
    content: "New amendment expands definition of rape to include non-penetrative sexual assault. Punishment enhanced to 10 years minimum.",
    source: "Criminal Law Amendment Act 2024",
    date: "2024-02-20"
  }
];

// 📝 Research endpoint
router.post('/research', (req, res) => {
  const { query } = req.body;
  
  if (!query || query.trim() === '') {
    return res.json({ 
      success: false, 
      message: 'Please enter a query',
      results: [] 
    });
  }
  
  console.log('🔍 Research query:', query);
  
  const queryLower = query.toLowerCase();
  const results = [];
  
  // Search in database
  for (const item of legalDatabase) {
    const searchText = (item.title + ' ' + item.content + ' ' + item.category).toLowerCase();
    
    // Check if any word from query matches
    const queryWords = queryLower.split(' ');
    let matchCount = 0;
    
    for (const word of queryWords) {
      if (word.length > 2 && searchText.includes(word)) {
        matchCount++;
      }
    }
    
    if (matchCount > 0) {
      results.push({
        ...item,
        relevance: matchCount // Higher = more relevant
      });
    }
  }
  
  // Sort by relevance (highest first)
  results.sort((a, b) => b.relevance - a.relevance);
  
  // Take top 5 results
  const topResults = results.slice(0, 5);
  
  // Generate summary (without AI)
  let summary = '';
  if (topResults.length === 0) {
    summary = 'No relevant legal information found for your query. Try rephrasing or using different keywords.';
  } else {
    summary = `📋 Found ${topResults.length} relevant legal updates:\n\n`;
    topResults.forEach((item, index) => {
      summary += `${index + 1}. **${item.title}**\n`;
      summary += `   ${item.content.substring(0, 150)}${item.content.length > 150 ? '...' : ''}\n`;
      summary += `   📌 Source: ${item.source} | 📅 ${item.date}\n\n`;
    });
    summary += `\n⚠️ Note: This is a summary of available information. Always verify with official sources.`;
  }
  
  res.json({
    success: true,
    query: query,
    summary: summary,
    results: topResults.map(item => ({
      title: item.title,
      content: item.content,
      source: item.source,
      date: item.date,
      category: item.category
    }))
  });
});

module.exports = router;
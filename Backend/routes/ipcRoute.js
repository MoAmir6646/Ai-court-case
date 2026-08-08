
const express = require('express');
const router = express.Router();
const ipcData = require('../data/ipcSections.json');

router.post('/lookup', (req, res) => {
  const { description } = req.body;
  
  console.log('📝 Received description:', description);
  
  if (!description || description.trim() === '') {
    return res.json({ sections: [] });
  }
  
  const descriptionLower = description.toLowerCase();
  const matchedSections = [];
  
  for (const [keyword, [section, description_text]] of Object.entries(ipcData)) {
    if (descriptionLower.includes(keyword.toLowerCase())) {
      matchedSections.push({
        section: `IPC ${section}`,
        description: description_text,
        keyword: keyword
      });
    }
  }
  
  const uniqueSections = [];
  const seenSections = new Set();
  for (const section of matchedSections) {
    if (!seenSections.has(section.section)) {
      seenSections.add(section.section);
      uniqueSections.push(section);
    }
  }
  
  console.log('✅ Matched sections:', uniqueSections);
  res.json({ sections: uniqueSections });
});

module.exports = router;
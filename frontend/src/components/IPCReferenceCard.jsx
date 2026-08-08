

import React, { useState, useEffect } from 'react';
import './IPCReferenceCard.css';

const IPCReferenceCard = ({ caseDescription }) => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 🔥 YAHAN FETCH API USE HOGI
  const fetchIPCSections = async (description) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:5000/api/ipc/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: description }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('IPC Sections:', data); // Debug ke liye
      setSections(data.sections);
      
    } catch (error) {
      console.error('IPC lookup failed:', error);
      setError('Failed to fetch IPC sections. Please try again.');
      setSections([]);
    } finally {
      setLoading(false);
    }
  };

  // Jab caseDescription change ho toh automatically fetch kare
  useEffect(() => {
    if (caseDescription && caseDescription.trim().length > 3) {
      fetchIPCSections(caseDescription);
    } else {
      setSections([]);
      setError('');
    }
  }, [caseDescription]); // 🔥 caseDescription change hone par trigger

  // Loading State
  if (loading) {
    return (
      <div className="ipc-card ipc-card--loading">
        <span className="ipc-loading__spinner" />
        <span className="ipc-loading__text">🔍 Searching IPC sections...</span>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="ipc-card ipc-card--error">
        <span>⚠️ {error}</span>
      </div>
    );
  }

  // No Results
  if (sections.length === 0 && caseDescription?.length > 3) {
    return (
      <div className="ipc-card ipc-card--empty">
        <p>📝 No IPC sections matched. Try adding more details.</p>
      </div>
    );
  }

  // Results
  return (
    <div className="ipc-card">
      <div className="ipc-card__header">
        <h4 className="ipc-card__title">⚖️ Quick Reference — Possibly Relevant Sections</h4>
        <p className="ipc-card__disclaimer">
          Auto-detected from your case description. Not legal advice — confirm applicability with your lawyer.
        </p>
      </div>

      <div className="ipc-card__sections">
        {sections.map((item, index) => (
          <div key={index} className="ipc-section">
            <div className="ipc-section__number">{item.section}</div>
            <div className="ipc-section__desc">{item.description}</div>
            <div className="ipc-section__keyword">🔑 Matched: "{item.keyword}"</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IPCReferenceCard;
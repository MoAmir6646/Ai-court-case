import React, { useState } from 'react';
import IPCQuickReference from '../components/IPCQuickReference';

const CaseForm = () => {
  const [caseDescription, setCaseDescription] = useState('');

  return (
    <div className="case-form-container">
      <h2>New Case</h2>
      
      {/* Case Description Input */}
      <div className="form-group">
        <label>Case Description:</label>
        <textarea
          className="case-textarea"
          placeholder="Describe the case in detail... (e.g., 'The accused committed murder of the victim')"
          value={caseDescription}
          onChange={(e) => setCaseDescription(e.target.value)}
          rows={6}
        />
      </div>

      {/* 🔥 IPC Quick Reference Component - YAHAN USE KARO */}
      <IPCQuickReference caseDescription={caseDescription} />

      {/* Rest of the form fields */}
      <div className="form-group">
        <label>Client Name:</label>
        <input type="text" placeholder="Enter client name" />
      </div>

      <button type="submit" className="submit-btn">
        Save Case
      </button>
    </div>
  );
};

export default CaseForm;
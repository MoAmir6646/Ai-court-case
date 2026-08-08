// import React, { useState } from 'react';
// import IPCQuickReference from '../components/IPCQuickReference';

// const CaseForm = () => {
//   const [caseDescription, setCaseDescription] = useState('');

//   return (
//     <div className="case-form-container">
//       <h2>New Case</h2>
      
//       {/* Case Description Input */}
//       <div className="form-group">
//         <label>Case Description:</label>
//         <textarea
//           className="case-textarea"
//           placeholder="Describe the case in detail... (e.g., 'The accused committed murder of the victim')"
//           value={caseDescription}
//           onChange={(e) => setCaseDescription(e.target.value)}
//           rows={6}
//         />
//       </div>

//       {/* 🔥 IPC Quick Reference Component - YAHAN USE KARO */}
//       <IPCQuickReference caseDescription={caseDescription} />

//       {/* Rest of the form fields */}
//       <div className="form-group">
//         <label>Client Name:</label>
//         <input type="text" placeholder="Enter client name" />
//       </div>

//       <button type="submit" className="submit-btn">
//         Save Case
//       </button>
//     </div>
//   );
// };

// export default CaseForm;
import React, { useState } from 'react';
import IPCQuickReference from '../components/IPCQuickReference';
import './CaseForm.css';

const CaseForm = () => {
  const [caseDescription, setCaseDescription] = useState('');

  return (
    <div className="case-form">
      <div className="case-form__card">
        <h2 className="case-form__title">New Case</h2>
        <p className="case-form__subtitle">
          Fill in the case details below. Our AI will assist with relevant IPC sections as you type.
        </p>

        {/* Case Description Input */}
        <div className="case-form__group">
          <label className="case-form__label">Case Description</label>
          <textarea
            className="case-form__textarea"
            placeholder="Describe the case in detail... (e.g., 'The accused committed murder of the victim')"
            value={caseDescription}
            onChange={(e) => setCaseDescription(e.target.value)}
            rows={6}
          />
        </div>

        {/* 🔥 IPC Quick Reference Component - YAHAN USE KARO */}
        <div className="case-form__ipc-wrap">
          <IPCQuickReference caseDescription={caseDescription} />
        </div>

        {/* Rest of the form fields */}
        <div className="case-form__group">
          <label className="case-form__label">Client Name</label>
          <input type="text" className="case-form__input" placeholder="Enter client name" />
        </div>

        <button type="submit" className="case-form__submit">
          Save Case
        </button>
      </div>
    </div>
  );
};

export default CaseForm;
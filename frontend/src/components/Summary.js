import React, { useState } from 'react';
import { summarizeDocuments } from '../api';

const Summary = () => {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setSummary('');

    try {
      const result = await summarizeDocuments();
      setSummary(result.summary);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content-section">
      <h2>Document Summary</h2>
      
      <button 
        className="generate-btn" 
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? 'Generating Summary...' : 'Generate Summary'}
      </button>

      {error && <div className="error">{error}</div>}

      {summary && (
        <div className="summary-content">
          {summary}
        </div>
      )}

      {loading && <div className="loading">Generating summary...</div>}
    </div>
  );
};

export default Summary;

import React, { useState } from 'react';
import { generateQuiz } from '../api';

const Quiz = () => {
  const [quiz, setQuiz] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [numMcq, setNumMcq] = useState(5);
  const [numShort, setNumShort] = useState(3);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setQuiz('');

    try {
      const result = await generateQuiz(numMcq, numShort);
      setQuiz(result.quiz);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content-section">
      <h2>Quiz Generator</h2>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ marginRight: '1rem' }}>
          MCQs: 
          <input 
            type="number" 
            value={numMcq} 
            onChange={(e) => setNumMcq(parseInt(e.target.value))}
            min="1"
            max="10"
            style={{ marginLeft: '0.5rem', width: '60px', padding: '0.5rem' }}
          />
        </label>
        <label>
          Short Answer: 
          <input 
            type="number" 
            value={numShort} 
            onChange={(e) => setNumShort(parseInt(e.target.value))}
            min="1"
            max="10"
            style={{ marginLeft: '0.5rem', width: '60px', padding: '0.5rem' }}
          />
        </label>
      </div>

      <button 
        className="generate-btn" 
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? 'Generating Quiz...' : 'Generate Quiz'}
      </button>

      {error && <div className="error">{error}</div>}

      {quiz && (
        <div className="quiz-content">
          {quiz}
        </div>
      )}

      {loading && <div className="loading">Generating quiz...</div>}
    </div>
  );
};

export default Quiz;

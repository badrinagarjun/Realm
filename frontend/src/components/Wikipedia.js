import React, { useState } from 'react';
import { searchWikipedia, addWikipediaContent } from '../api';
import './Wikipedia.css';

function Wikipedia() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setMessage('Please enter a search topic');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const data = await searchWikipedia(searchQuery);
      setSearchResults(data.results || []);
      if (data.results.length === 0) {
        setMessage('No results found');
      }
    } catch (error) {
      setMessage('Error searching Wikipedia: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddContent = async (topic) => {
    setLoading(true);
    setMessage('');
    try {
      const data = await addWikipediaContent(topic, 2);
      setMessage(`✓ Added ${data.pages_added} Wikipedia page(s) with ${data.chunks_created} chunks: ${data.titles.join(', ')}`);
      setSearchResults([]);
      setSearchQuery('');
    } catch (error) {
      setMessage('Error adding Wikipedia content: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = async () => {
    if (!searchQuery.trim()) {
      setMessage('Please enter a topic');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const data = await addWikipediaContent(searchQuery, 2);
      setMessage(`✓ Added ${data.pages_added} Wikipedia page(s) with ${data.chunks_created} chunks: ${data.titles.join(', ')}`);
      setSearchQuery('');
      setSearchResults([]);
    } catch (error) {
      setMessage('Error adding Wikipedia content: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wikipedia-container">
      <h2>📚 Add Wikipedia Knowledge</h2>
      <p className="description">
        Enhance your study materials with Wikipedia content. Search for topics and add them to your knowledge base.
      </p>

      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Enter a topic (e.g., Photosynthesis, Newton's Laws, Indian History...)"
            disabled={loading}
          />
          <div className="button-group">
            <button onClick={handleSearch} disabled={loading}>
              🔍 Search
            </button>
            <button onClick={handleQuickAdd} disabled={loading} className="quick-add-btn">
              ⚡ Quick Add
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className={`message ${message.startsWith('✓') ? 'success' : message.startsWith('Error') ? 'error' : 'info'}`}>
          {message}
        </div>
      )}

      {loading && <div className="loading">Loading...</div>}

      {searchResults.length > 0 && (
        <div className="results-section">
          <h3>Search Results - Click to Add:</h3>
          <div className="results-list">
            {searchResults.map((title, index) => (
              <div key={index} className="result-item">
                <div className="result-title">{title}</div>
                <button 
                  onClick={() => handleAddContent(title)}
                  disabled={loading}
                  className="add-btn"
                >
                  ➕ Add to Knowledge Base
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="info-section">
        <h3>💡 How it works:</h3>
        <ul>
          <li><strong>Quick Add:</strong> Instantly fetch and add top Wikipedia pages for your topic</li>
          <li><strong>Search First:</strong> Browse available Wikipedia articles before adding</li>
          <li>Added content will be included in Q&A, summaries, and quizzes</li>
          <li>Complements your uploaded documents with verified knowledge</li>
        </ul>
      </div>
    </div>
  );
}

export default Wikipedia;

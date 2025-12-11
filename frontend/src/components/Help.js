import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../HelpPage.css';

const Help = () => {
  const navigate = useNavigate();
  
  return (
    <div className="help-page-wrapper">
      <div className="help-container-full">
        <button className="help-back-btn" onClick={() => navigate('/')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Chat
        </button>
        
        <div className="help-header">
          <h1>REALM Help Center</h1>
          <p>Your AI-powered study companion</p>
        </div>

        <div className="help-content">
          <section className="help-section">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem'}}>
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              Getting Started
            </h2>
            <div className="help-card">
              <h3>Upload Your Study Materials</h3>
              <p>Click "Add sources" in the sidebar to upload PDF, PowerPoint (PPTX), or text files. You can also drag and drop files directly into the upload modal. REALM will analyze your documents and make them searchable.</p>
            </div>
            <div className="help-card">
              <h3>Ask Questions</h3>
              <p>Type any question about your uploaded materials in the chat box. REALM will search through your documents and provide answers with sources.</p>
            </div>
          </section>

          <section className="help-section">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem'}}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              Key Features
            </h2>
            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <h3>Smart Q&A</h3>
                <p>Ask questions in natural language and get accurate answers extracted from your documents with source citations.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                </div>
                <h3>AI Summaries</h3>
                <p>Click the "Summary" button to generate comprehensive summaries of your uploaded materials, perfect for quick review.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 11l3 3L22 4"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                  </svg>
                </div>
                <h3>Tailor-Made Quizzes</h3>
                <p>Generate customized quizzes with adjustable difficulty levels and question counts. Mix multiple-choice and short-answer questions based strictly on your uploaded content.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                  </svg>
                </div>
                <h3>Multi-Language Support</h3>
                <p>Get responses in 13+ languages including English, Spanish, French, German, Chinese, Japanese, and more.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                </div>
                <h3>Related Questions</h3>
                <p>After each answer, REALM suggests related questions to deepen your understanding of the topic.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4a9eff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <path d="M12 1v6m0 6v6m5.2-13.2l-4.3 4.3m-2 2l-4.2 4.2m13.2-.1l-4.2-4.2m-2-2L8.8 2.8"/>
                  </svg>
                </div>
                <h3>Light & Dark Mode</h3>
                <p>Switch between light and dark themes in Settings to match your preference and reduce eye strain.</p>
              </div>
            </div>
          </section>

          <section className="help-section">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem'}}>
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              How to Use
            </h2>
            <div className="help-card">
              <h3>Managing Documents</h3>
              <ul>
                <li><strong>Add Sources:</strong> Click the "Add sources" button to upload files</li>
                <li><strong>Remove Files:</strong> Click the × button next to any file in the sidebar</li>
                <li><strong>Clear Chat:</strong> Clears conversation history but keeps your uploaded documents</li>
                <li><strong>New Chat:</strong> Clears both conversation history and all uploaded documents</li>
              </ul>
            </div>
            <div className="help-card">
              <h3>Changing Language</h3>
              <ul>
                <li>Click the Settings icon (⚙️) in the top right</li>
                <li>Select "Language" and choose your preferred language</li>
                <li>All future responses will be in the selected language</li>
              </ul>
            </div>
            <div className="help-card">
              <h3>Switching Themes</h3>
              <ul>
                <li>Click the Settings icon (⚙️) in the top right</li>
                <li>Select "Themes" and choose Light, Dark, or System</li>
                <li>Your preference is saved automatically</li>
              </ul>
            </div>
          </section>

          <section className="help-section">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem'}}>
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              Best Practices
            </h2>
            <div className="tips-grid">
              <div className="tip-card">
                <h4>Ask Specific Questions</h4>
                <p>The more specific your question, the better the answer. Instead of "Tell me about this," ask "What are the key differences between X and Y?"</p>
              </div>
              <div className="tip-card">
                <h4>Upload Related Materials</h4>
                <p>Upload documents on similar topics together for more comprehensive answers that draw connections across sources.</p>
              </div>
              <div className="tip-card">
                <h4>Use Suggested Questions</h4>
                <p>Click on the related questions below answers to explore topics more deeply and discover connections.</p>
              </div>
              <div className="tip-card">
                <h4>Review Quiz Explanations</h4>
                <p>Read the detailed explanations after each quiz question to reinforce your learning and understanding.</p>
              </div>
            </div>
          </section>

          <section className="help-section">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem'}}>
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              FAQ
            </h2>
            <div className="faq-list">
              <div className="faq-item">
                <h4>What file types are supported?</h4>
                <p>REALM supports PDF (.pdf), PowerPoint (.pptx), and text files (.txt).</p>
              </div>
              <div className="faq-item">
                <h4>Is my data secure?</h4>
                <p>Your uploaded documents are stored on the server and remain until you click "New Chat" or manually delete them.</p>
              </div>
              <div className="faq-item">
                <h4>How many documents can I upload?</h4>
                <p>You can upload a maximum of 5 files at a time. Delete existing files to upload new ones.</p>
              </div>
              <div className="faq-item">
                <h4>Can I use REALM offline?</h4>
                <p>No, REALM requires an internet connection to process documents and generate responses.</p>
              </div>
            </div>
          </section>

          <section className="help-section help-footer">
            <h2>Need More Help?</h2>
            <p>For additional support or to report issues, visit our <a href="https://github.com/badrinagarjun/realm" target="_blank" rel="noopener noreferrer">GitHub repository</a>.</p>
            <p style={{marginTop: '1rem'}}>Want to send feedback? <a href="https://badrinagarjun.github.io/#contact" target="_blank" rel="noopener noreferrer">Contact me</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Help;

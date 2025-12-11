/*
DUPLICATE FUNCTION COMMENTED OUT AS REQUESTED
const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingFile, setRenamingFile] = useState(null);
  const [newFileName, setNewFileName] = useState('');
  const [hoveredFile, setHoveredFile] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showThemeSubmenu, setShowThemeSubmenu] = useState(false);
  const [showLanguageSubmenu, setShowLanguageSubmenu] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'English');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [userScrolled, setUserScrolled] = useState(false);
  // ...rest of duplicate ChatInterface function...
};
*/
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useDropzone } from 'react-dropzone';
import { uploadFiles, queryDocuments, summarizeDocuments, generateQuiz, removeFile, clearDocuments } from '../api';
import QuizMessage from './QuizMessage';
import { Upload, Plus, Menu, Send, FileCheck, Sparkles, Settings } from 'lucide-react';
// ...existing code...

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingFile, setRenamingFile] = useState(null);
  const [newFileName, setNewFileName] = useState('');
  const [hoveredFile, setHoveredFile] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showThemeSubmenu, setShowThemeSubmenu] = useState(false);
  const [showLanguageSubmenu, setShowLanguageSubmenu] = useState(false);
  const [showResponseModeSubmenu, setShowResponseModeSubmenu] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'English');
  const [responseMode, setResponseMode] = useState(localStorage.getItem('responseMode') || 'detailed');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const lastScrollTop = useRef(0);
  const scrollTimeout = useRef(null);
  // ...other state...

  // Scroll behavior respects user's manual scroll preferences
  const scrollToBottom = () => {
    if (autoScroll && messagesEndRef.current && chatContainerRef.current) {
      const chatContainer = chatContainerRef.current;
      // Apply immediate scroll position to prevent interference with manual navigation
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    const handleScroll = (e) => {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 10;
      
      // Cancel existing delayed action if present
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
      
      // Identify upward scroll direction indicating manual interaction
      const scrolledUp = scrollTop < lastScrollTop.current;
      
      if (scrolledUp && !isAtBottom) {
        // Disable automatic scrolling when user navigates upward
        setAutoScroll(false);
      } else if (isAtBottom) {
        // Restore automatic behavior when user returns to latest content
        scrollTimeout.current = setTimeout(() => {
          setAutoScroll(true);
        }, 100);
      }
      
      lastScrollTop.current = scrollTop;
    };

    chatContainer.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      chatContainer.removeEventListener('scroll', handleScroll);
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    // Prevent automatic positioning when displaying quiz content
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.isQuiz) {
      return; // Omit scroll adjustment for quiz display
    }
    scrollToBottom();
  }, [messages, loading, autoScroll]);
  // ...rest of ChatInterface component...

// ...existing code...

// ...existing code...
// ...existing code...

  // Attach visual theme styling to root application element
  useEffect(() => {
    const appElement = document.querySelector('.app');
    if (appElement) {
      appElement.classList.remove('light', 'dark');
      if (theme === 'Light') {
        appElement.classList.add('light');
      } else if (theme === 'Dark') {
        appElement.classList.add('dark');
      } else {
        // Follow operating system appearance preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        appElement.classList.add(prefersDark ? 'dark' : 'light');
      }
    }
  }, [theme]);

  // Dismiss settings panel on external click detection
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSettings) {
        const settingsElement = document.querySelector('.settings-dropdown');
        const settingsButton = document.querySelector('.toggle-btn[title="Settings"]');
        
        if (settingsElement && !settingsElement.contains(event.target) && 
            settingsButton && !settingsButton.contains(event.target)) {
          setShowSettings(false);
          setShowThemeSubmenu(false);
          setShowLanguageSubmenu(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  // Hide context menu upon clicking elsewhere in document
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (contextMenu) {
        const contextMenuElement = document.querySelector('.context-menu');
        if (contextMenuElement && !contextMenuElement.contains(event.target)) {
          setContextMenu(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [contextMenu]);

  // Handle dropped files for document processing
  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    console.log('Files dropped:', acceptedFiles);

    // Dismiss upload dialog as soon as files are chosen
    setShowUploadModal(false);

    // Add files immediately with processing state
    const newFiles = acceptedFiles.map(f => ({
      name: f.name,
      originalName: f.name,
      uploadedAt: new Date().toISOString(),
      processing: true
    }));
    
    console.log('Adding files to state:', newFiles);
    setUploadedFiles(prev => {
      const updated = [...prev, ...newFiles];
      console.log('Updated files state:', updated);
      return updated;
    });

    setUploading(true);
    try {
      const result = await uploadFiles(acceptedFiles);
      console.log('Upload result:', result);
      // Mark files as processed
      setUploadedFiles(prev => prev.map(file => 
        newFiles.find(nf => nf.name === file.name) 
          ? { ...file, processing: false }
          : file
      ));
      
      addSystemMessage(`✅ Successfully uploaded ${result.files.length} file(s)`);
    } catch (error) {
      // Remove failed files
      setUploadedFiles(prev => prev.filter(file => 
        !newFiles.find(nf => nf.name === file.name)
      ));
      addSystemMessage(`❌ Failed to upload files: ${error.response?.data?.detail || 'Unknown error'}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'text/plain': ['.txt']
    },
    noClick: true
  });

  const addSystemMessage = (content, type = 'success') => {
    setMessages(prev => [...prev, {
      role: 'system',
      content,
      type,
      timestamp: new Date().toISOString()
    }]);
  };

  // Helper function to map backend filenames to display names
  const mapSourceToDisplayName = (originalSource) => {
    const file = uploadedFiles.find(f => f.originalName === originalSource);
    return file ? file.name : originalSource;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Create sequence of status messages with realistic delays
    const statuses = [
      { text: 'Reading sources...', duration: 800 },
      { text: 'Scanning documents...', duration: 1000 },
      { text: 'Analyzing context...', duration: 900 },
      { text: 'Finding relevant information...', duration: 1200 },
      { text: 'Synthesizing answer...', duration: 1100 }
    ];

    let currentStatus = 0;
    const updateStatus = () => {
      if (currentStatus < statuses.length) {
        setLoadingStatus(statuses[currentStatus].text);
        currentStatus++;
        if (currentStatus < statuses.length) {
          setTimeout(updateStatus, statuses[currentStatus - 1].duration);
        }
      }
    };
    
    // Initiate status message progression
    updateStatus();

    try {
      console.log('🌐 Sending query with language:', language, 'and response mode:', responseMode);
      const result = await queryDocuments(input, language, selectedFiles.length > 0 ? selectedFiles : null, responseMode);
      
      // Determine whether response originates from supplementary knowledge base
      if (result.from_external && result.initial_response) {
        // Display preliminary acknowledgment before external lookup result
        const initialMessage = {
          role: 'assistant',
          content: result.initial_response,
          sources: [],
          timestamp: new Date().toISOString(),
          isStreaming: false
        };
        setMessages(prev => [...prev, initialMessage]);
        
        // Brief pause before presenting encyclopedia content
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      
      // Convert backend identifiers to user-friendly labels, preserving external source format
      const displaySources = result.sources.map(source => 
        source.startsWith('Wikipedia:') ? source : mapSourceToDisplayName(source)
      );
      
      // Identify whether content contains quiz questions
      const isQuizResponse = result.is_quiz || false;
      
      // Establish initial message container for progressive text rendering
      const assistantMessage = {
        role: 'assistant',
        content: '',
        sources: [],  // Conceal source attribution during text generation
        suggestions: result.suggestions || [],
        timestamp: new Date().toISOString(),
        isStreaming: true,
        isQuiz: isQuizResponse
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Display quiz content instantly, bypassing character animation
      if (isQuizResponse) {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            ...newMessages[newMessages.length - 1],
            content: `### 🎯 Quiz\n\n${result.answer}`,
            isStreaming: false
          };
          return newMessages;
        });
      } else {
        // Animate text appearance through incremental character revelation
        const text = result.answer;
        const sources = displaySources;
        const chunkSize = 5; // Reveal five characters per iteration
        const delay = 8; // Eight millisecond interval between updates
        let currentIndex = 0;
        
        const streamChunk = () => {
          if (currentIndex < text.length) {
            const nextIndex = Math.min(currentIndex + chunkSize, text.length);
            setMessages(prev => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = {
                ...newMessages[newMessages.length - 1],
                content: text.substring(0, nextIndex)
              };
              return newMessages;
            });
            currentIndex = nextIndex;
            setTimeout(streamChunk, delay);
          } else {
            // Text rendering finished, reveal source citations
            setMessages(prev => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = {
                ...newMessages[newMessages.length - 1],
                isStreaming: false,
                sources: sources  // Present attribution once text display concludes
              };
              return newMessages;
            });
          }
        };
        
        streamChunk();
      }
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: '❌ Error: ' + (error.response?.data?.detail || 'Failed to get response'),
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setLoadingStatus('');
    }
  };

  const handleSummary = async () => {
    setLoading(true);
    setLoadingStatus('Generating summary...');
    try {
      const result = await summarizeDocuments(null, language, selectedFiles.length > 0 ? selectedFiles : null, responseMode);
      
      // Insert summary with animated text progression
      const summaryContent = `### 📝 Summary\n\n${result.summary}`;
      const assistantMessage = {
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        isStreaming: true
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Character-by-character text animation
      const chunkSize = 5;
      const delay = 8;
      let currentIndex = 0;
      
      const streamChunk = () => {
        if (currentIndex < summaryContent.length) {
          const nextIndex = Math.min(currentIndex + chunkSize, summaryContent.length);
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              ...newMessages[newMessages.length - 1],
              content: summaryContent.substring(0, nextIndex)
            };
            return newMessages;
          });
          currentIndex = nextIndex;
          setTimeout(streamChunk, delay);
        } else {
          // Text animation concluded
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              ...newMessages[newMessages.length - 1],
              isStreaming: false
            };
            return newMessages;
          });
        }
      };
      
      streamChunk();
    } catch (error) {
      addSystemMessage(`❌ Failed to generate summary: ${error.response?.data?.detail || 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
      setLoadingStatus('');
    }
  };

  const handleQuiz = async (numQuestions = 10) => {
    setLoading(true);
    setLoadingStatus('Generating quiz...');
    try {
      console.log(`🎯 Generating ${numQuestions} quiz questions with language:`, language);
      const result = await generateQuiz(numQuestions, 0, null, language, selectedFiles.length > 0 ? selectedFiles : null); // Multiple choice only, excluding written responses
      console.log('Quiz result:', result);
      
      // The quiz comes as a plain text string, not a structured object
      const quizContent = `### 🎯 Quiz\n\n${result.quiz}`;

      console.log('Quiz content to display:', quizContent);

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: quizContent,
        timestamp: new Date().toISOString(),
        isQuiz: true
      }]);
    } catch (error) {
      console.error('Quiz error:', error);
      addSystemMessage(`❌ Failed to generate quiz: ${error.response?.data?.detail || error.message || 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
      setLoadingStatus('');
    }
  };

  // handleRemoveFile and handleClearAll are defined but never used; removed to clear warnings

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!uploading) {
        handleSend();
      }
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <div className={`sidebar ${!showSidebar ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Sources
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="toggle-btn" onClick={() => setShowSidebar(!showSidebar)}>
              {showSidebar ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="9" y1="3" x2="9" y2="21"></line>
                </svg>
              ) : <Menu size={20} />}
            </button>
            {/* Export button next to settings */}
            {/* Export buttons removed as requested */}
          </div>
        </div>

        <div className="sidebar-actions">
          <button 
            className="new-chat-btn" 
            onClick={async () => {
              try {
                await clearDocuments();
                setMessages([]);
                setInput('');
                setUploadedFiles([]);
                addSystemMessage('✨ Started new chat - all previous documents cleared');
              } catch (error) {
                console.error('Failed to clear documents:', error);
                addSystemMessage('❌ Failed to start new chat', 'error');
              }
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>New Chat</span>
          </button>
        </div>

        <div className="file-upload-section">
          <button className="add-source-btn" onClick={() => setShowUploadModal(true)}>
            <Plus size={18} />
            <span>Add sources</span>
          </button>

        </div>

        <div className="files-list">
          {uploadedFiles.length === 0 ? (
            <div className="empty-sources">
              <div className="icon">📄</div>
              <p><strong>Sources will appear here</strong></p>
              <p>Click Add sources above to add PDFs, PowerPoint, or text files.</p>
            </div>
          ) : (
            <>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                padding: '0.75rem 1rem',
                borderBottom: '1px solid var(--border-color)',
                marginBottom: '0.5rem'
              }}>
                <span style={{ 
                  fontSize: '0.85rem', 
                  color: 'var(--text-secondary)',
                  fontWeight: '500'
                }}>
                  Select all sources
                </span>
                <div
                  onClick={() => {
                    if (selectedFiles.length === uploadedFiles.length) {
                      setSelectedFiles([]);
                    } else {
                      setSelectedFiles(uploadedFiles.map(f => f.name));
                    }
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(74, 158, 255, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = selectedFiles.length === uploadedFiles.length && uploadedFiles.length > 0 ? '#4a9eff' : 'transparent'}
                  style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid #5a5a5a',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: selectedFiles.length === uploadedFiles.length && uploadedFiles.length > 0 ? '#4a9eff' : 'transparent',
                    transition: 'all 0.2s',
                    boxSizing: 'border-box',
                    minWidth: '20px',
                    minHeight: '20px'
                  }}
                >
                  {selectedFiles.length === uploadedFiles.length && uploadedFiles.length > 0 && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
              </div>
              {uploadedFiles.map((file, idx) => {
                const getFileIcon = (filename) => {
                  const ext = filename.split('.').pop().toLowerCase();
                  if (ext === 'pdf') return (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#ff4444" opacity="0.15"/>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#ff4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="14 2 14 8 20 8" stroke="#ff4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <text x="12" y="16" fontSize="6" fill="#ff4444" textAnchor="middle" fontWeight="600" fontFamily="sans-serif">PDF</text>
                    </svg>
                  );
                  if (ext === 'pptx' || ext === 'ppt') return (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#ff6b35" opacity="0.15"/>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#ff6b35" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="14 2 14 8 20 8" stroke="#ff6b35" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <text x="12" y="16" fontSize="6" fill="#ff6b35" textAnchor="middle" fontWeight="600" fontFamily="sans-serif">PPT</text>
                    </svg>
                  );
                  return (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#4a9eff" opacity="0.15"/>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#4a9eff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="14 2 14 8 20 8" stroke="#4a9eff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="9" y1="13" x2="15" y2="13" stroke="#4a9eff" strokeWidth="1.5" strokeLinecap="round"/>
                      <line x1="9" y1="17" x2="15" y2="17" stroke="#4a9eff" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  );
                };
                return (
                  <div 
                    key={idx} 
                    className="file-item" 
                    onMouseEnter={() => {
                      if (!file.processing) {
                        setHoveredFile(file.name);
                      }
                    }}
                    onMouseLeave={() => setHoveredFile(null)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      padding: '0.75rem 0.5rem',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                      position: 'relative'
                    }}>
                    <div className="file-info" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, overflow: 'hidden', position: 'relative' }}>
                      {hoveredFile === file.name && !file.processing ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const fileItemRect = e.currentTarget.closest('.file-item').getBoundingClientRect();
                            setContextMenu({
                              x: fileItemRect.left,
                              y: fileItemRect.bottom + 4,
                              fileName: file.name
                            });
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '4px',
                            color: 'var(--text-secondary)',
                            transition: 'all 0.2s',
                            flexShrink: 0,
                            width: '20px',
                            height: '20px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="2"/>
                            <circle cx="12" cy="12" r="2"/>
                            <circle cx="12" cy="19" r="2"/>
                          </svg>
                        </button>
                      ) : (
                        getFileIcon(file.name)
                      )}
                      {renamingFile === file.name ? (
                        <input
                          type="text"
                          value={newFileName}
                          onChange={(e) => setNewFileName(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              const extension = file.name.split('.').pop();
                              const newFullName = `${newFileName}.${extension}`;
                              // Update display name only, keep originalName for backend
                              const updatedFiles = uploadedFiles.map(f => 
                                f.name === file.name ? { ...f, name: newFullName } : f
                              );
                              setUploadedFiles(updatedFiles);
                              setRenamingFile(null);
                              setNewFileName('');
                            } else if (e.key === 'Escape') {
                              setRenamingFile(null);
                              setNewFileName('');
                            }
                          }}
                          onBlur={() => {
                            setRenamingFile(null);
                            setNewFileName('');
                          }}
                          autoFocus
                          style={{
                            flex: 1,
                            padding: '4px 8px',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            backgroundColor: 'var(--bg-color)',
                            color: 'var(--text-color)',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                        />
                      ) : (
                        <div className="file-name" style={{ 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap',
                          flex: 1
                        }}>
                          {file.name}
                        </div>
                      )}
                    </div>
                    {file.processing ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{flexShrink: 0}}>
                        <circle cx="12" cy="12" r="10" stroke="#e0e0e0" strokeWidth="2.5"/>
                        <circle 
                          cx="12" 
                          cy="12" 
                          r="10" 
                          stroke="#4a9eff" 
                          strokeWidth="2.5" 
                          strokeLinecap="round"
                          strokeDasharray="63"
                          strokeDashoffset="15"
                          style={{
                            animation: 'spinner-rotate 1.4s linear infinite',
                            transformOrigin: 'center'
                          }}
                        />
                      </svg>
                    ) : (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selectedFiles.includes(file.name)) {
                            setSelectedFiles(selectedFiles.filter(name => name !== file.name));
                          } else {
                            setSelectedFiles([...selectedFiles, file.name]);
                          }
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(74, 158, 255, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = selectedFiles.includes(file.name) ? '#4a9eff' : 'transparent'}
                        style={{
                          width: '20px',
                          height: '20px',
                          border: '2px solid #5a5a5a',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: selectedFiles.includes(file.name) ? '#4a9eff' : 'transparent',
                          transition: 'all 0.2s',
                          flexShrink: 0,
                          boxSizing: 'border-box',
                          minWidth: '20px',
                          minHeight: '20px'
                        }}
                      >
                        {selectedFiles.includes(file.name) && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main">
        
        <div className="chat-header">
          {!showSidebar && (
            <button className="toggle-btn" onClick={() => setShowSidebar(true)}>
              <Menu size={20} />
            </button>
          )}
          <h1>
            REALM
          </h1>
          <div 
            style={{ marginLeft: 'auto', position: 'relative' }}
          >
            <button 
              className="toggle-btn" 
              title="Settings"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings size={20} />
            </button>
            
            {showSettings && (
                <div className="settings-dropdown">
                  {/* Help option removed from settings dialog */}
                  
                  <button
                    className="settings-menu-item"
                    onClick={() => {
                      window.open('https://badrinagarjun.github.io/#contact', '_blank');
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span>Send feedback</span>
                  </button>                  <div className="settings-divider"></div>
                  
                  <div 
                    className="settings-submenu"
                  >
                    <div 
                      className="settings-menu-item-label"
                      onClick={() => setShowThemeSubmenu(!showThemeSubmenu)}
                    >
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        style={{ 
                          transition: 'transform 0.2s',
                          transform: showThemeSubmenu ? 'rotate(90deg)' : 'rotate(0deg)'
                        }}
                      >
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="4"></circle>
                        <path d="M12 2v2"></path>
                        <path d="M12 20v2"></path>
                        <path d="m4.93 4.93 1.41 1.41"></path>
                        <path d="m17.66 17.66 1.41 1.41"></path>
                        <path d="M2 12h2"></path>
                        <path d="M20 12h2"></path>
                        <path d="m6.34 17.66-1.41 1.41"></path>
                        <path d="m19.07 4.93-1.41 1.41"></path>
                      </svg>
                      <span>Theme</span>
                    </div>
                    {showThemeSubmenu && (
                      <div className="settings-theme-options">
                      <button
                        className={`theme-option ${theme === 'Light' ? 'active' : ''}`}
                        onClick={() => {
                          setTheme('Light');
                          localStorage.setItem('theme', 'Light');
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="4"></circle>
                          <path d="M12 2v2"></path>
                          <path d="M12 20v2"></path>
                          <path d="m4.93 4.93 1.41 1.41"></path>
                          <path d="m17.66 17.66 1.41 1.41"></path>
                          <path d="M2 12h2"></path>
                          <path d="M20 12h2"></path>
                          <path d="m6.34 17.66-1.41 1.41"></path>
                          <path d="m19.07 4.93-1.41 1.41"></path>
                        </svg>
                        Light mode
                      </button>
                      <button
                        className={`theme-option ${theme === 'Dark' ? 'active' : ''}`}
                        onClick={() => {
                          setTheme('Dark');
                          localStorage.setItem('theme', 'Dark');
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                        </svg>
                        Dark mode
                      </button>
                      <button
                        className={`theme-option ${theme === 'System' ? 'active' : ''}`}
                        onClick={() => {
                          setTheme('System');
                          localStorage.setItem('theme', 'System');
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                          <line x1="8" y1="21" x2="16" y2="21"></line>
                          <line x1="12" y1="17" x2="12" y2="21"></line>
                        </svg>
                        Device
                      </button>
                      </div>
                    )}
                  </div>
                  
                  <div 
                    className="settings-submenu"
                  >
                    <div 
                      className="settings-menu-item-label"
                      onClick={() => setShowLanguageSubmenu(!showLanguageSubmenu)}
                    >
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        style={{ 
                          transition: 'transform 0.2s',
                          transform: showLanguageSubmenu ? 'rotate(90deg)' : 'rotate(0deg)'
                        }}
                      >
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                        <path d="M2 12h20"></path>
                      </svg>
                      <span>Language</span>
                    </div>
                    {showLanguageSubmenu && (
                      <div className="settings-language-options">
                      <button
                        className={`theme-option ${language === 'English' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('English');
                          localStorage.setItem('language', 'English');
                        }}
                      >
                        English
                      </button>
                      <button
                        className={`theme-option ${language === 'Spanish' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Spanish');
                          localStorage.setItem('language', 'Spanish');
                        }}
                      >
                        Spanish
                      </button>
                      <button
                        className={`theme-option ${language === 'French' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('French');
                          localStorage.setItem('language', 'French');
                        }}
                      >
                        French
                      </button>
                      <button
                        className={`theme-option ${language === 'German' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('German');
                          localStorage.setItem('language', 'German');
                        }}
                      >
                        German
                      </button>
                      <button
                        className={`theme-option ${language === 'Chinese' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Chinese');
                          localStorage.setItem('language', 'Chinese');
                        }}
                      >
                        Chinese
                      </button>
                      <button
                        className={`theme-option ${language === 'Japanese' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Japanese');
                          localStorage.setItem('language', 'Japanese');
                        }}
                      >
                        Japanese
                      </button>
                      <button
                        className={`theme-option ${language === 'Korean' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Korean');
                          localStorage.setItem('language', 'Korean');
                        }}
                      >
                        Korean
                      </button>
                      <button
                        className={`theme-option ${language === 'Hindi' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Hindi');
                          localStorage.setItem('language', 'Hindi');
                        }}
                      >
                        Hindi
                      </button>
                      <button
                        className={`theme-option ${language === 'Arabic' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Arabic');
                          localStorage.setItem('language', 'Arabic');
                        }}
                      >
                        Arabic
                      </button>
                      <button
                        className={`theme-option ${language === 'Portuguese' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Portuguese');
                          localStorage.setItem('language', 'Portuguese');
                        }}
                      >
                        Portuguese
                      </button>
                      <button
                        className={`theme-option ${language === 'Russian' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Russian');
                          localStorage.setItem('language', 'Russian');
                        }}
                      >
                        Russian
                      </button>
                      <button
                        className={`theme-option ${language === 'Italian' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Italian');
                          localStorage.setItem('language', 'Italian');
                        }}
                      >
                        Italian
                      </button>
                      <button
                        className={`theme-option ${language === 'Tamil' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Tamil');
                          localStorage.setItem('language', 'Tamil');
                        }}
                      >
                        Tamil
                      </button>
                      <button
                        className={`theme-option ${language === 'Turkish' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Turkish');
                          localStorage.setItem('language', 'Turkish');
                        }}
                      >
                        Turkish
                      </button>
                      <button
                        className={`theme-option ${language === 'Dutch' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Dutch');
                          localStorage.setItem('language', 'Dutch');
                        }}
                      >
                        Dutch
                      </button>
                      <button
                        className={`theme-option ${language === 'Swedish' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Swedish');
                          localStorage.setItem('language', 'Swedish');
                        }}
                      >
                        Swedish
                      </button>
                      <button
                        className={`theme-option ${language === 'Greek' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Greek');
                          localStorage.setItem('language', 'Greek');
                        }}
                      >
                        Greek
                      </button>
                      <button
                        className={`theme-option ${language === 'Hebrew' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Hebrew');
                          localStorage.setItem('language', 'Hebrew');
                        }}
                      >
                        Hebrew
                      </button>
                      <button
                        className={`theme-option ${language === 'Polish' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Polish');
                          localStorage.setItem('language', 'Polish');
                        }}
                      >
                        Polish
                      </button>
                      <button
                        className={`theme-option ${language === 'Ukrainian' ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage('Ukrainian');
                          localStorage.setItem('language', 'Ukrainian');
                        }}
                      >
                        Ukrainian
                      </button>
                      </div>
                    )}
                  </div>
                  
                  <div 
                    className="settings-submenu"
                  >
                    <div 
                      className="settings-menu-item-label"
                      onClick={() => setShowResponseModeSubmenu(!showResponseModeSubmenu)}
                    >
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        style={{ 
                          transition: 'transform 0.2s',
                          transform: showResponseModeSubmenu ? 'rotate(90deg)' : 'rotate(0deg)'
                        }}
                      >
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        <path d="M12 7v6"></path>
                        <path d="M9 10h6"></path>
                      </svg>
                      <span>Response Mode</span>
                    </div>
                    {showResponseModeSubmenu && (
                      <div className="settings-language-options">
                      <button
                        className={`theme-option ${responseMode === 'detailed' ? 'active' : ''}`}
                        onClick={() => {
                          setResponseMode('detailed');
                          localStorage.setItem('responseMode', 'detailed');
                        }}
                      >
                        Detailed
                      </button>
                      <button
                        className={`theme-option ${responseMode === 'brief' ? 'active' : ''}`}
                        onClick={() => {
                          setResponseMode('brief');
                          localStorage.setItem('responseMode', 'brief');
                        }}
                      >
                        Brief
                      </button>
                      </div>
                    )}
                  </div>
                </div>
            )}
          </div>
        </div>

        <div className="messages-container" ref={chatContainerRef}>
          {messages.length === 0 && !loading ? (
            <div className="empty-chat">
              <div className="upload-icon">
                <Upload size={48} strokeWidth={1.5} />
              </div>
              <h2>Add a source to get started</h2>
              <p>Upload your study materials to begin chatting</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
              <div className="message-content">
                {message.isQuiz ? (
                  <QuizMessage 
                    quizText={message.content.replace('### 🎯 Quiz\n\n', '')} 
                    onGenerateMore={() => handleQuiz(5)}
                  />
                ) : message.role === 'assistant' ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  <p>{message.content}</p>
                )}
                
                {message.sources && message.sources.length > 0 && !message.isStreaming && (
                  <div className="message-sources" style={{marginTop: '0.75rem', fontSize: '0.85rem', color: '#888'}}>
                    <strong>Sources:</strong> {message.sources.join(', ')}
                  </div>
                )}
                
                {message.suggestions && message.suggestions.length > 0 && message.role === 'assistant' && !message.isQuiz && !message.isStreaming && (
                  <div className="suggested-questions">
                    <div className="suggestions-label">Related questions:</div>
                    {message.suggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        className="suggestion-btn"
                        onClick={async () => {
                          if (loading) return;
                          const userMessage = { role: 'user', content: suggestion, timestamp: new Date().toISOString() };
                          setMessages(prev => [...prev, userMessage]);
                          setLoading(true);

                          const statuses = [
                            { text: 'Reading sources...', duration: 800 },
                            { text: 'Scanning documents...', duration: 1000 },
                            { text: 'Analyzing context...', duration: 900 },
                            { text: 'Finding relevant information...', duration: 1200 },
                            { text: 'Synthesizing answer...', duration: 1100 }
                          ];

                          let currentStatus = 0;
                          const updateStatus = () => {
                            if (currentStatus < statuses.length) {
                              setLoadingStatus(statuses[currentStatus].text);
                              currentStatus++;
                              if (currentStatus < statuses.length) {
                                setTimeout(updateStatus, statuses[currentStatus - 1].duration);
                              }
                            }
                          };
                          updateStatus();

                          try {
                            const result = await queryDocuments(suggestion, language, selectedFiles.length > 0 ? selectedFiles : null, responseMode);
                            
                            // Map backend sources to display names
                            const displaySources = result.sources.map(mapSourceToDisplayName);
                            
                            const assistantMessage = {
                              role: 'assistant',
                              content: '',
                              sources: displaySources,
                              suggestions: result.suggestions || [],
                              timestamp: new Date().toISOString(),
                              isStreaming: true
                            };
                            setMessages(prev => [...prev, assistantMessage]);
                            
                            const text = result.answer;
                            const chunkSize = 5;
                            const delay = 8;
                            let currentIndex = 0;
                            
                            const streamChunk = () => {
                              if (currentIndex < text.length) {
                                const nextIndex = Math.min(currentIndex + chunkSize, text.length);
                                setMessages(prev => {
                                  const newMessages = [...prev];
                                  newMessages[newMessages.length - 1] = {
                                    ...newMessages[newMessages.length - 1],
                                    content: text.substring(0, nextIndex)
                                  };
                                  return newMessages;
                                });
                                currentIndex = nextIndex;
                                setTimeout(streamChunk, delay);
                              } else {
                                setMessages(prev => {
                                  const newMessages = [...prev];
                                  newMessages[newMessages.length - 1] = {
                                    ...newMessages[newMessages.length - 1],
                                    isStreaming: false
                                  };
                                  return newMessages;
                                });
                              }
                            };
                            
                            streamChunk();
                          } catch (error) {
                            const errorMessage = {
                              role: 'assistant',
                              content: '❌ Error: ' + (error.response?.data?.detail || 'Failed to get response'),
                              timestamp: new Date().toISOString()
                            };
                            setMessages(prev => [...prev, errorMessage]);
                          } finally {
                            setLoading(false);
                            setLoadingStatus('');
                          }
                        }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )))}

          {loading && (
            <div className="message assistant">
              <div className="message-content">
                <div className="loading-indicator">
                  {loadingStatus}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-area">
          <div className="input-container">
            <div className="action-buttons">
              <button className="action-btn" onClick={handleSummary} disabled={uploadedFiles.length === 0 || loading || uploading}>
                <FileCheck size={16} />
                <span>Summary</span>
              </button>
              <button className="action-btn" onClick={() => handleQuiz(10)} disabled={uploadedFiles.length === 0 || loading || uploading}>
                <Sparkles size={16} />
                <span>Quiz</span>
              </button>
              <button 
                className="action-btn clear" 
                onClick={() => {
                  setMessages([]);
                  setInput('');
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"></polyline>
                  <polyline points="23 20 23 14 17 14"></polyline>
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path>
                </svg>
                <span>Clear Chat</span>
              </button>
            </div>
            <div className="input-wrapper">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Upload a source to get started"
                disabled={loading}
              />
              <button 
                className="send-btn" 
                onClick={handleSend}
                disabled={loading || !input.trim() || uploadedFiles.length === 0 || uploading}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="context-menu"
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: 1000,
            minWidth: '180px',
            overflow: 'hidden'
          }}
        >
          <div 
            className="context-menu-item"
            onClick={() => {
              console.log('Rename clicked for:', contextMenu.fileName);
              setRenamingFile(contextMenu.fileName);
              setNewFileName(contextMenu.fileName.replace(/\.[^/.]+$/, '')); // Remove extension
              setContextMenu(null);
            }}
            style={{
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--hover-bg)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
            <span>Rename source</span>
          </div>
          <div 
            className="context-menu-item"
            onClick={async () => {
              console.log('Remove clicked for:', contextMenu.fileName);
              const fileName = contextMenu.fileName;
              const fileToRemove = uploadedFiles.find(f => f.name === fileName);
              const originalFileName = fileToRemove?.originalName || fileName;
              setContextMenu(null);
              
              // Use originalName for backend removal
              try {
                console.log('Calling removeFile API with:', originalFileName);
                await removeFile(originalFileName);
                console.log('File removed from backend');
                setUploadedFiles(prev => prev.filter(f => f.name !== fileName));
                setSelectedFiles(prev => prev.filter(name => name !== fileName));
                addSystemMessage(`✅ Removed ${fileName}`);
              } catch (error) {
                console.error('Remove file error:', error);
                addSystemMessage(`❌ Failed to remove file: ${error.response?.data?.detail || 'Unknown error'}`, 'error');
              }
            }}
            style={{
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'background 0.2s',
              color: '#ef4444'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--hover-bg)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <span>Remove source</span>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="upload-modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowUploadModal(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            
            <div {...getRootProps()} className={`upload-dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              <Upload size={64} strokeWidth={1.5} />
              <h2>or drop your files here</h2>
              <p>PDF, PPTX, or TXT files • Max 5 files</p>
              
              <button 
                className="upload-files-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  document.querySelector('.upload-modal input[type="file"]').click();
                }}
              >
                Upload files
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;


import React, { useState } from 'react';

const QuizMessage = ({ quizText, onGenerateMore }) => {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showExplanations, setShowExplanations] = useState({});

  // Convert raw text into structured question objects
  const parseQuiz = (text) => {
    const questions = [];
    
    // Isolate multiple choice portion from full quiz content
    const mcqSection = text.split(/SHORT ANSWER QUESTIONS?:/i)[0];
    
    // Adaptable pattern matching accommodates formatting variations
    // Processes diverse spacing and structural arrangements
    const lines = mcqSection.split('\n');
    let currentQuestion = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Identify question beginning through numeric prefix detection
      const questionMatch = line.match(/^(\d+)\.\s+(.+)/);
      if (questionMatch) {
        // Store completed question before starting new one
        if (currentQuestion && currentQuestion.options.A) {
          questions.push(currentQuestion);
        }
        
        // Initialize fresh question container
        currentQuestion = {
          id: questionMatch[1],
          question: questionMatch[2],
          options: {},
          correctAnswer: null,
          explanation: ''
        };
        continue;
      }
      
      // Recognize answer choice markers and associated text
      const optionMatch = line.match(/^([A-D])[)\]]\s+(.+)/);
      if (optionMatch && currentQuestion) {
        currentQuestion.options[optionMatch[1]] = optionMatch[2].trim();
        continue;
      }
      
      // Extract designated correct option and explanation
      const answerMatch = line.match(/Correct Answer:\s*([A-D])[)\]]?\s*(.+)?/i);
      if (answerMatch && currentQuestion) {
        currentQuestion.correctAnswer = answerMatch[1];
        if (answerMatch[2]) {
          currentQuestion.explanation = answerMatch[2].trim();
        }
        continue;
      }
      
      // Collect multi-line explanation content
      if (currentQuestion && currentQuestion.correctAnswer && line && !line.match(/^[A-D][)\]]/)) {
        if (currentQuestion.explanation) {
          currentQuestion.explanation += ' ' + line;
        } else {
          currentQuestion.explanation = line;
        }
      }
    }
    
    // Append final question to collection
    if (currentQuestion && currentQuestion.options.A && currentQuestion.correctAnswer) {
      questions.push(currentQuestion);
    }
    
    return questions;
  };

  const questions = parseQuiz(quizText);

  const handleAnswerClick = (questionId, option) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
    
    setShowExplanations(prev => ({
      ...prev,
      [questionId]: true
    }));
  };

  const isCorrect = (questionId, option) => {
    const question = questions.find(q => q.id === questionId);
    return question && option === question.correctAnswer;
  };

  const isSelected = (questionId, option) => {
    return selectedAnswers[questionId] === option;
  };

  if (questions.length === 0) {
    // Display raw content when structure extraction unsuccessful
    return <div className="quiz-fallback">{quizText}</div>;
  }

  return (
    <div className="interactive-quiz">
      <h3>Interactive Quiz</h3>
      <p className="quiz-instruction">Click on your answer to see if you're correct!</p>
      
      {questions.map((q, index) => (
        <div key={q.id} className="quiz-question">
          <div className="question-header">
            <span className="question-number">Question {index + 1}</span>
          </div>
          <p className="question-text">{q.question}</p>
          
          <div className="options-grid">
            {Object.entries(q.options).map(([letter, text]) => {
              const selected = isSelected(q.id, letter);
              const correct = isCorrect(q.id, letter);
              const answered = selectedAnswers[q.id];
              
              let className = 'option-card';
              if (selected) {
                className += correct ? ' correct' : ' incorrect';
              } else if (answered && correct) {
                className += ' show-correct';
              }
              
              return (
                <button
                  key={letter}
                  className={className}
                  onClick={() => handleAnswerClick(q.id, letter)}
                  disabled={!!answered}
                >
                  <span className="option-letter">{letter}</span>
                  <span className="option-text">{text}</span>
                  {selected && (
                    <span className="result-icon">
                      {correct ? '✓' : '✗'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          {showExplanations[q.id] && (
            <div className={`explanation ${isCorrect(q.id, selectedAnswers[q.id]) ? 'correct' : 'incorrect'}`}>
              <strong>
                {isCorrect(q.id, selectedAnswers[q.id]) ? '✓ Correct!' : '✗ Incorrect'}
              </strong>
              {!isCorrect(q.id, selectedAnswers[q.id]) && (
                <p className="correct-answer-info">
                  <strong>Correct Answer:&nbsp;&nbsp;{q.correctAnswer}) {q.options[q.correctAnswer]}</strong>
                </p>
              )}
              <p>{q.explanation}</p>
              
              {/* Source context section */}
              <div className="source-context">
                <div className="source-header">
                  <span className="source-icon">📄</span>
                  <span className="source-count">1 source</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
      
      {questions.length >= 3 && (
        <div className="quiz-actions">
          <button className="generate-more-btn" onClick={onGenerateMore}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
            </svg>
            Generate More Questions
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizMessage;

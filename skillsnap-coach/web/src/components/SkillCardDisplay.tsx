import { useState } from 'react';
import type { SkillCard } from '../types';
import { speakText, stopSpeaking } from '../utils';
import { saveCompletion } from '../storage';
import { Chatbot } from './Chatbot';

interface SkillCardDisplayProps {
  skillCard: SkillCard;
  skillId: string;
  role: string;
  onComplete: () => void;
}

export function SkillCardDisplay({
  skillCard,
  skillId,
  role,
  onComplete,
}: SkillCardDisplayProps) {
  const [screen, setScreen] = useState<'content' | 'teachback'>('content');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>(
    new Array(skillCard.teachBack.questions.length).fill(null)
  );
  const [showResult, setShowResult] = useState(false);

  const handleReadAloud = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);

    // Build text to speak
    let text = `${skillCard.title}. `;

    skillCard.steps.forEach((step, i) => {
      text += `Step ${i + 1}. ${step.say}. ${step.do}. `;
    });

    text += 'Watch out for: ';
    skillCard.watchOutFor.forEach((w) => {
      text += `${w.issue}. ${w.fix}. `;
    });

    text += `There will be ${skillCard.teachBack.questions.length} quiz questions to test your understanding.`;

    speakText(text);

    // Reset speaking state when done (approximate)
    setTimeout(() => setIsSpeaking(false), text.length * 50);
  };

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    const newAnswers = [...quizAnswers];
    newAnswers[questionIndex] = optionIndex;
    setQuizAnswers(newAnswers);
  };

  const handleSubmitQuiz = () => {
    setShowResult(true);
  };

  const correctCount = quizAnswers.filter(
    (answer, index) => answer === skillCard.teachBack.questions[index].correctAnswer
  ).length;
  const totalQuestions = skillCard.teachBack.questions.length;
  const passed = correctCount >= Math.ceil(totalQuestions * 0.7); // 70% to pass

  const handleComplete = async () => {
    await saveCompletion({
      skillId,
      role,
      timestamp: new Date().toISOString(),
      quizAnswers: quizAnswers.map(a => a ?? -1),
      correctCount,
      totalQuestions,
      passed,
    });
    onComplete();
  };

  // Show teach-back screen
  if (screen === 'teachback') {
    return (
      <div>
        <div className="card">
          <button
            onClick={() => setScreen('content')}
            className="button button-secondary"
            style={{ marginBottom: '1rem' }}
          >
            ← Back to Content
          </button>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
            ✅ Quiz - Test Your Knowledge
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            Answer all questions to complete this skill. You need {Math.ceil(totalQuestions * 0.7)} or more correct to pass.
          </p>

          <div>
            {skillCard.teachBack.questions.map((question, qIndex) => (
              <div
                key={qIndex}
                style={{
                  marginBottom: '2rem',
                  padding: '1rem',
                  background: showResult 
                    ? quizAnswers[qIndex] === question.correctAnswer 
                      ? '#f0fdf4' 
                      : quizAnswers[qIndex] !== null 
                        ? '#fef2f2' 
                        : '#f9fafb'
                    : '#f9fafb',
                  borderRadius: '8px',
                  border: showResult
                    ? `2px solid ${quizAnswers[qIndex] === question.correctAnswer ? '#10b981' : quizAnswers[qIndex] !== null ? '#ef4444' : '#e5e7eb'}`
                    : '2px solid #e5e7eb',
                }}
              >
                <p style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '1.125rem' }}>
                  Question {qIndex + 1} of {totalQuestions}
                </p>
                <p style={{ marginBottom: '1rem', fontSize: '1rem' }}>
                  {question.question}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {question.options.map((option, oIndex) => {
                    const isSelected = quizAnswers[qIndex] === oIndex;
                    const isCorrect = oIndex === question.correctAnswer;
                    const showCorrectAnswer = showResult && isCorrect;
                    const showWrongAnswer = showResult && isSelected && !isCorrect;

                    return (
                      <button
                        key={oIndex}
                        onClick={() => !showResult && handleAnswerSelect(qIndex, oIndex)}
                        disabled={showResult}
                        style={{
                          padding: '1rem',
                          border: showCorrectAnswer 
                            ? '2px solid #10b981'
                            : showWrongAnswer
                              ? '2px solid #ef4444'
                              : isSelected
                                ? '2px solid #3b82f6'
                                : '2px solid #d1d5db',
                          borderRadius: '8px',
                          background: showCorrectAnswer
                            ? '#d1fae5'
                            : showWrongAnswer
                              ? '#fee2e2'
                              : isSelected
                                ? '#dbeafe'
                                : 'white',
                          cursor: showResult ? 'default' : 'pointer',
                          textAlign: 'left',
                          fontSize: '1rem',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              border: showCorrectAnswer || showWrongAnswer
                                ? 'none'
                                : isSelected
                                  ? '2px solid #3b82f6'
                                  : '2px solid #d1d5db',
                              background: showCorrectAnswer
                                ? '#10b981'
                                : showWrongAnswer
                                  ? '#ef4444'
                                  : isSelected
                                    ? '#3b82f6'
                                    : 'transparent',
                              flexShrink: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '0.875rem',
                            }}
                          >
                            {showCorrectAnswer ? '✓' : showWrongAnswer ? '✗' : isSelected ? '✓' : ''}
                          </div>
                          <span>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {!showResult && (
              <button
                onClick={handleSubmitQuiz}
                className="button"
                disabled={quizAnswers.some(a => a === null)}
                style={{ width: '100%', marginTop: '1rem' }}
              >
                Submit Quiz
              </button>
            )}

            {showResult && (
              <div
                style={{
                  marginTop: '1rem',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  background: passed ? '#d1fae5' : '#fee2e2',
                  border: `3px solid ${passed ? '#10b981' : '#ef4444'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                  {passed ? '🎉' : '📚'}
                </div>
                <p style={{ fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                  {passed ? 'Great Job!' : 'Keep Learning'}
                </p>
                <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>
                  You got {correctCount} out of {totalQuestions} correct ({Math.round((correctCount / totalQuestions) * 100)}%)
                </p>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {passed 
                    ? 'You have successfully completed this training!' 
                    : 'Review the content and try again to pass.'}
                </p>
              </div>
            )}

            {showResult && (
              <button
                onClick={handleComplete}
                className="button button-success"
                style={{ marginTop: '1rem', width: '100%' }}
              >
                {passed ? 'Complete Training' : 'Mark as Attempted'}
              </button>
            )}
          </div>
        </div>

        <div className="disclaimer">{skillCard.disclaimer}</div>
      </div>
    );
  }

  // Show content screen
  return (
    <div>
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          {skillCard.title}
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          ⏱ ~{skillCard.timeSeconds} seconds
        </p>

        <button
          onClick={handleReadAloud}
          className="button button-secondary"
          style={{ marginBottom: '1.5rem' }}
        >
          {isSpeaking ? '🔇 Stop Reading' : '🔊 Read Aloud'}
        </button>

        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Steps</h3>
        <ol className="step-list">
          {skillCard.steps.map((step, i) => (
            <li key={i} className="step-item">
              <span className="step-number">{i + 1}</span>
              <div className="step-say">{step.say}</div>
              <div className="step-do">
                <strong>Do:</strong> {step.do}
              </div>
              <div className="step-why">
                <strong>Why:</strong> {step.why}
              </div>
            </li>
          ))}
        </ol>

        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>
          ⚠️ Watch Out For
        </h3>
        {skillCard.watchOutFor.map((w, i) => (
          <div key={i} className="watch-out">
            <div className="watch-out-title">{w.issue}</div>
            <div style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              <strong>Why:</strong> {w.why}
            </div>
            <div style={{ fontSize: '0.875rem' }}>
              <strong>Fix:</strong> {w.fix}
            </div>
          </div>
        ))}

        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>
          🚨 When to Escalate
        </h3>
        <ul style={{ marginBottom: '1.5rem', paddingLeft: '1.5rem' }}>
          {skillCard.whenToEscalate.map((item, i) => (
            <li key={i} style={{ marginBottom: '0.5rem' }}>
              {item}
            </li>
          ))}
        </ul>

        <Chatbot skillCard={skillCard} role={role} skillId={skillId} />
      </div>

      {/* Teach-Back Check */}
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
          ✅ Teach-Back Check
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          When you're ready, proceed to the teach-back check to validate your understanding.
        </p>
        <button
          onClick={() => setScreen('teachback')}
          className="button"
          style={{ width: '100%' }}
        >
          Proceed to Teach-Back Check →
        </button>
      </div>

      <div className="disclaimer">{skillCard.disclaimer}</div>
    </div>
  );
}

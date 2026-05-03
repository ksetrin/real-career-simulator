import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { QuizQuestion } from '../../../shared/types';

interface QuizCardProps {
  question: QuizQuestion;
  selectedOptionIds: string[];
  isVerified: boolean;
  isCorrect?: boolean;
  explanation: string | null;
  isExplaining: boolean;
  explanationError?: string | null;
  onOptionToggle: (optionId: string) => void;
  onVerify: () => void;
  onExplain?: () => void;
  onDontKnow?: () => void;
  onNext: () => void;
  nextButtonText?: string;
  currentIndex?: number;
  totalQuestions?: number;
  categoryLabel?: string;
  footerExtra?: React.ReactNode;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  question,
  selectedOptionIds,
  isVerified,
  isCorrect,
  explanation,
  isExplaining,
  explanationError,
  onOptionToggle,
  onVerify,
  onExplain,
  onDontKnow,
  onNext,
  nextButtonText = 'Next ›',
  currentIndex,
  totalQuestions,
  categoryLabel,
  footerExtra,
}) => {
  const hasSelected = selectedOptionIds.length > 0;

  return (
    <div className="quiz-card">
      <div className="quiz-card-head">
        <div className="quiz-meta">
          {currentIndex !== undefined && totalQuestions !== undefined && (
            <span className="quiz-badge-index">
              Вопрос {currentIndex} / {totalQuestions}
            </span>
          )}
          {categoryLabel && (
            <span className="quiz-badge-category">{categoryLabel}</span>
          )}
          {question.minLevel && (
            <span className="q-tier-b">TIER {question.minLevel}</span>
          )}
        </div>
        <div className="quiz-question-text">{question.question}</div>
      </div>

      <div className="quiz-options">
        {question.options.map((opt, idx) => {
          const isSelected = selectedOptionIds.includes(opt.id);
          let btnClass = 'quiz-option-btn';

          if (isVerified) {
            if (opt.isCorrect) {
              btnClass += ' correct';
            } else if (isSelected) {
              btnClass += ' wrong';
            } else {
              btnClass += ' dimmed';
            }
          } else if (isSelected) {
            btnClass += ' selected';
          }

          return (
            <button
              key={opt.id}
              className={btnClass}
              onClick={() => !isVerified && onOptionToggle(opt.id)}
              disabled={isVerified}
            >
              <span className="quiz-option-marker">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span>{opt.text}</span>
            </button>
          );
        })}

        {isVerified && (
          <div style={{ marginTop: 12 }}>
            {isCorrect ? (
              <div className="quiz-feedback-banner correct">
                ✓ ОТВЕТ ВЕРНЫЙ
              </div>
            ) : (
              <div className="quiz-feedback-banner wrong">
                ✕ ОТВЕТ НЕВЕРНЫЙ
              </div>
            )}

            {/* Explanation requests */}
            {!isCorrect && onExplain && (
              <>
                {!explanation && !isExplaining && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={onExplain}
                    style={{
                      marginTop: 8,
                      marginBottom: 8,
                      color: 'var(--orchid)',
                      borderColor: 'var(--orchid-dim)',
                      background: 'var(--orchid-bed)',
                    }}
                  >
                    Почему неверно? →
                  </button>
                )}

                {isExplaining && (
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: 'var(--ink-04)',
                      margin: '10px 0',
                    }}
                  >
                    Анализ Оракула...
                  </div>
                )}

                {explanationError && (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--rust)',
                      margin: '8px 0',
                    }}
                  >
                    Ошибка Оракула: {explanationError}
                  </div>
                )}

                {explanation && (
                  <div className="quiz-explanation-box">
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 9,
                        color: 'var(--orchid)',
                        letterSpacing: '0.08em',
                        marginBottom: 6,
                        textTransform: 'uppercase',
                        fontWeight: 700,
                      }}
                    >
                      Tech Lead's Explanation
                    </div>
                    <div className="markdown-body" style={{ fontSize: 13, lineHeight: 1.65 }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{explanation}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Action buttons footer */}
            <div className="quiz-footer">
              <button className="btn btn-teal" onClick={onNext}>
                {nextButtonText}
              </button>
              {footerExtra}
            </div>
          </div>
        )}

        {!isVerified && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="quiz-footer" style={{ borderTop: 'none', padding: 0 }}>
              <button
                className="btn btn-amber"
                disabled={!hasSelected}
                onClick={onVerify}
                style={{ opacity: hasSelected ? 1 : 0.4 }}
              >
                Verify Answer ›
              </button>
              {footerExtra}
            </div>
            {onDontKnow && (
              <div style={{ textAlign: 'center' }}>
                <button
                  onClick={onDontKnow}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    color: 'var(--ink-05)',
                    letterSpacing: '0.08em',
                    padding: '4px 8px',
                    textDecoration: 'underline',
                    textDecorationStyle: 'dotted',
                  }}
                >
                  Я не знаю — показать ответ
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

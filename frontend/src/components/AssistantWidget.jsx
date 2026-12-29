import React, { useEffect, useRef, useState } from 'react';
import client from '../api/client';
import './AssistantWidget.css';

const WELCOME_MESSAGE = {
  role: 'assistant',
  content: 'Hi! I can help with general shopping questions. Ask in English, Nepali, or Romanized Nepali.',
};

export default function AssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const conversationRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    inputRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages, error, isSending]);

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    const userMessage = { role: 'user', content };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages.slice(-20));
    setDraft('');
    setError('');
    setIsSending(true);

    try {
      const response = await client.post('/assistant/chat', {
        messages: nextMessages.slice(-8),
      });
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: response.data.reply },
      ].slice(-20));
    } catch (requestError) {
      setError(requestError.message || 'The assistant is temporarily unavailable. Please try again shortly.');
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="assistant-widget">
      {isOpen && (
        <section id="assistant-dialog" className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title">
          <header className="assistant-header">
            <div className="assistant-brand-mark" aria-hidden="true">S</div>
            <div className="assistant-heading">
              <p className="assistant-eyebrow">SastoMarket</p>
              <h2 id="assistant-title">How can I help?</h2>
            </div>
            <button
              type="button"
              className="assistant-close"
              aria-label="Close shopping assistant"
              onClick={() => setIsOpen(false)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <div className="assistant-notice">
            Product, policy, order, and cart lookups are not available yet.
          </div>

          <div className="assistant-conversation" ref={conversationRef} role="log" aria-label="Conversation" aria-live="polite">
            {messages.map((message, index) => (
              <div
                className={`assistant-row assistant-row-${message.role}`}
                key={`${index}-${message.role}`}
              >
                {message.role === 'assistant' && <span className="assistant-avatar" aria-hidden="true">S</span>}
                <p className={`assistant-message assistant-message-${message.role}`}>{message.content}</p>
              </div>
            ))}
            {isSending && (
              <div className="assistant-row assistant-row-assistant">
                <span className="assistant-avatar" aria-hidden="true">S</span>
                <div className="assistant-typing" role="status">
                  <span className="sr-only">Assistant is thinking</span>
                  <span /><span /><span />
                </div>
              </div>
            )}
            {error && <p className="assistant-error" role="alert">{error}</p>}
          </div>

          <form className="assistant-compose" onSubmit={sendMessage}>
            <label className="sr-only" htmlFor="assistant-message">Your message</label>
            <input
              id="assistant-message"
              ref={inputRef}
              type="text"
              maxLength={800}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question..."
              autoComplete="off"
              disabled={isSending}
            />
            <button type="submit" disabled={!draft.trim() || isSending} aria-label="Send message">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15m-6-6 6 6-6 6" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="assistant-launcher"
        aria-expanded={isOpen}
        aria-controls="assistant-dialog"
        aria-label={isOpen ? 'Close shopping assistant' : 'Open shopping assistant'}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {isOpen
            ? <path d="m6 6 12 12M18 6 6 18" />
            : <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2 1-4a7.5 7.5 0 1 1 16-5.5Z" />}
        </svg>
        <span className="assistant-launcher-label">{isOpen ? 'Close' : 'Ask us'}</span>
      </button>
    </div>
  );
}

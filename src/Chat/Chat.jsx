/**
 * Chat — mobile-first layout, full-height chat with safe-area support
 */
import React, { useState, useEffect, useRef } from 'react';

const SUGGESTIONS = [
  'Best fertilizer for paddy?',
  'How to control leaf miner in tomato?',
  'When to sow onion seeds in TN?',
  'Signs of fungal disease in crops?',
  'How much water does maize need?',
];

const TypingDots = () => (
  <div className="d-flex align-items-end gap-2 mb-2">
    <div className="d-flex align-items-center justify-content-center rounded-circle border flex-shrink-0"
      style={{ width: 32, height: 32, background: 'var(--green-pale)', fontSize: 14 }}>🌾</div>
    <div className="px-3 py-2 border" style={{ borderRadius: '18px 18px 18px 4px', background: '#fff' }}>
      {[0, 1, 2].map(j => (
        <span key={j} className="d-inline-block rounded-circle mx-1"
          style={{ width: 7, height: 7, background: 'var(--green-mid)', animation: `bounce 1s ${j * 0.15}s infinite` }} />
      ))}
    </div>
  </div>
);

const ChatBubble = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <div className={`d-flex align-items-end gap-2 mb-2 ${isUser ? 'justify-content-end' : 'justify-content-start'}`}>
      {!isUser && (
        <div className="d-flex align-items-center justify-content-center rounded-circle border flex-shrink-0"
          style={{ width: 30, height: 30, background: 'var(--green-pale)', fontSize: 13 }}>🌾</div>
      )}
      <div className="px-3 py-2"
        style={{
          maxWidth: '80%', fontSize: 14, lineHeight: 1.65, fontWeight: 300, whiteSpace: 'pre-wrap',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          background: isUser ? 'var(--green-deep)' : '#fff',
          color: isUser ? '#fff' : '#1a1a1a',
          border: isUser ? 'none' : '1px solid #dee2e6',
        }}>
        {message.text}
      </div>
    </div>
  );
};

const SuggestionChips = ({ suggestions, onSelect }) => (
  <div className="d-flex flex-wrap gap-2 mb-3">
    {suggestions.map((s, i) => (
      <button key={i} className="btn btn-sm btn-outline-secondary rounded-pill" style={{ fontSize: 12 }}
        onClick={() => onSelect(s)}>{s}</button>
    ))}
  </div>
);

const Chat = () => {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Vanakkam! 🌾 I am your D2D AI farming assistant. Ask me anything about crops, pests, fertilizers, or market tips!' }
  ]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    setTimeout(() => inputRef.current?.focus(), 50);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: 'You are D2D (Farm to Door), an expert AI farming assistant for Indian farmers in Tamil Nadu. Give practical, concise advice about crops, pests, diseases, fertilizers. Be friendly. Simple English.',
          messages: [
            ...messages.filter((_, i) => i > 0).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
            { role: 'user', content: msg },
          ],
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.content[0].text }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, could not connect. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100svh - var(--nav-h) - var(--tab-h))', maxWidth: 780, margin: '0 auto', padding: '12px 12px 0' }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-3 p-3 card border rounded-4 flex-shrink-0">
        <div className="d-flex align-items-center justify-content-center rounded-3 bg-green-deep flex-shrink-0 text-white"
          style={{ width: 44, height: 44, fontSize: 20 }}>🤖</div>
        <div className="flex-grow-1 min-width-0">
          <h5 className="mb-0" style={{ fontSize: 15 }}>D2D AI Farming Assistant</h5>
          <small className="text-muted" style={{ fontSize: 11 }}>Powered by D2D AI · Always available</small>
        </div>
        <div className="d-flex align-items-center gap-1 px-2 py-1 rounded-pill flex-shrink-0"
          style={{ background: '#eaf3de', fontSize: 11, color: '#3B6D11' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#3B6D11' }} />
          Online
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '4px 0' }}>
        {messages.map((m, i) => <ChatBubble key={i} message={m} />)}
        {loading && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && <SuggestionChips suggestions={SUGGESTIONS} onSelect={sendMessage} />}

      {/* Input */}
      <div className="input-group border rounded-pill overflow-hidden ps-3 mb-3 flex-shrink-0"
        style={{ background: '#fff', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <input
          ref={inputRef}
          type="text"
          className="form-control border-0 shadow-none"
          placeholder="Ask about crops, diseases, fertilizers…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          disabled={loading}
          style={{ fontSize: 14, background: 'transparent', minHeight: 48 }}
        />
        <button
          className="btn rounded-circle m-1 d-flex align-items-center justify-content-center"
          style={{
            width: 42, height: 42, border: 'none', fontSize: 16,
            background: input.trim() && !loading ? 'var(--green-deep)' : '#dee2e6',
            color: '#fff',
          }}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}>
          ➤
        </button>
      </div>

      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>
    </div>
  );
};

export default Chat;

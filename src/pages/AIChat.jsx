import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import RecipeCard from '../components/RecipeCard';
import { processMessage, QUICK_SUGGESTIONS } from '../utils/chatEngine';

export default function AIChat() {
  const [messages, setMessages] = useLocalStorage('ft_chat_history', []);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    const userMsg = { role: 'user', text: text.trim(), timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const response = processMessage(text.trim());
      const aiMsg = { role: 'ai', ...response, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 400 + Math.random() * 600);
  }, [messages, setMessages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex-1 flex flex-col pb-nav">
      {/* Header */}
      <div className="px-4 pt-2 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">AI Assistant</h1>
          <p className="text-sm text-text-secondary">Ask me about meals, recipes & nutrition</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="px-3 py-1.5 rounded-xl bg-bg-elevated text-xs text-text-muted font-medium">
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 space-y-3">
        {/* Welcome message if empty */}
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <div className="glass rounded-2xl p-6 text-center">
              <span className="text-4xl mb-3 block">🤖</span>
              <h2 className="text-lg font-bold text-text-primary mb-1">FitTrack AI</h2>
              <p className="text-xs text-text-muted mb-4 leading-relaxed">
                I can suggest meals, find recipes, create meal plans, and answer nutrition questions — all offline!
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {QUICK_SUGGESTIONS.slice(0, 4).map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="px-3 py-1.5 rounded-xl glass text-xs text-purple-400 font-medium active:scale-95 transition-transform"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'user' ? (
              <div className="max-w-[80%] px-4 py-2.5 rounded-2xl rounded-br-md gradient-purple text-white text-sm">
                {msg.text}
              </div>
            ) : (
              <div className="max-w-[90%] space-y-2">
                <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
                  {/* Text with markdown-like bold */}
                  <div className="text-sm text-text-primary leading-relaxed whitespace-pre-line">
                    {formatAIText(msg.text)}
                  </div>
                </div>
                {/* Recipe cards if present */}
                {msg.recipes && msg.recipes.length > 0 && (
                  <div className="space-y-2 pl-1">
                    {msg.recipes.map(r => (
                      <RecipeCard key={r.id} recipe={r} compact />
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="glass rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}

        {/* Quick suggestions after messages */}
        {messages.length > 0 && !isTyping && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {QUICK_SUGGESTIONS.slice(0, 4).map(s => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="px-2.5 py-1 rounded-lg bg-bg-elevated text-[10px] text-text-muted font-medium active:scale-95 transition-transform"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 py-3 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about meals, recipes..."
          className="flex-1 glass rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-purple-500/40"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="w-12 h-12 rounded-xl gradient-purple text-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform flex-shrink-0"
        >
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
}

/**
 * Simple markdown-like formatting for AI text
 * Converts **bold** to styled spans
 */
function formatAIText(text) {
  if (!text) return '';
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-purple-400">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

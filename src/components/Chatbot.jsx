import React, { useState, useRef, useEffect } from 'react';
import {
  FiMessageSquare, FiX, FiSend, FiTrash2, FiZap,
} from 'react-icons/fi';

function TypingIndicator() {
  return (
    <div className="chat-bubble-bot flex items-center gap-1 py-3">
      <span className="typing-dot w-2 h-2 rounded-full bg-slate-400 inline-block" />
      <span className="typing-dot w-2 h-2 rounded-full bg-slate-400 inline-block" />
      <span className="typing-dot w-2 h-2 rounded-full bg-slate-400 inline-block" />
    </div>
  );
}

export default function Chatbot({ messages, isOpen, isTyping, sendMessage, clearChat, toggleChat }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    sendMessage(text);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const SUGGESTIONS = [
    'Where is the ISS right now?',
    'How fast is the ISS going?',
    'Who is in space today?',
    'What are the top news headlines?',
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        id="chatbot-toggle"
        onClick={toggleChat}
        aria-label="Open AI chat"
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? 'bg-slate-700 dark:bg-slate-600 rotate-90'
            : 'bg-gradient-to-br from-space-500 to-cosmic-600 hover:scale-110 animate-glow'
        }`}
      >
        {isOpen ? (
          <FiX className="text-white text-2xl" />
        ) : (
          <FiMessageSquare className="text-white text-2xl" />
        )}
        {!isOpen && messages.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-aurora-500 text-white text-xs flex items-center justify-center font-bold">
            {Math.min(messages.length, 9)}
          </span>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          id="chatbot-window"
          className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-1.5rem)] h-[520px] max-h-[75vh] flex flex-col glass-card border border-space-500/30 shadow-2xl animate-slide-in overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-space-600/90 to-cosmic-600/90">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <FiZap className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm">PocketWise AI</p>
              <p className="text-white/60 text-xs truncate">Dashboard-aware assistant</p>
            </div>
            <button
              onClick={clearChat}
              aria-label="Clear chat"
              className="p-1.5 text-white/60 hover:text-red-400 hover:bg-white/10 rounded-lg transition-colors"
              title="Clear chat history"
            >
              <FiTrash2 className="text-sm" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center space-y-4 pt-4">
                <div className="text-5xl">🤖</div>
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Hi! I'm PocketWise AI
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Ask me about ISS position, speed, or news headlines.
                  </p>
                </div>
                <div className="space-y-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(s)}
                      className="w-full text-left text-xs px-3 py-2 glass-card text-slate-600 dark:text-slate-300 hover:border-space-500/50 hover:text-space-500 dark:hover:text-space-400 transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
              >
                <div
                  className={
                    msg.role === 'user'
                      ? 'chat-bubble-user'
                      : `chat-bubble-bot ${msg.isError ? 'border-red-500/30 bg-red-500/5' : ''}`
                  }
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <TypingIndicator />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 dark:border-slate-700 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about ISS or news…"
                disabled={isTyping}
                className="flex-1 resize-none max-h-24 px-3 py-2.5 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border-0 focus:ring-2 focus:ring-space-500 outline-none transition-all disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-space-500 to-cosmic-600 text-white flex items-center justify-center flex-shrink-0 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
              >
                <FiSend className="text-sm" />
              </button>
            </div>
            <p className="text-center text-xs text-slate-400 mt-2">
              Powered by Mistral-7B · Context-restricted
            </p>
          </div>
        </div>
      )}
    </>
  );
}

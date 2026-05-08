import { useState, useCallback } from 'react';
import { queryAI } from '../services/aiApi';
import { readLocal, writeLocal } from '../utils/cache';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'chat_messages';
const MAX_MESSAGES = 30;

export function useChat(dashboardContext) {
  const [messages, setMessages] = useState(() => {
    return readLocal(STORAGE_KEY) || [];
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const persistMessages = (msgs) => {
    const trimmed = msgs.slice(-MAX_MESSAGES);
    writeLocal(STORAGE_KEY, trimmed);
    return trimmed;
  };

  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim()) return;

      const userMsg = { role: 'user', content: text, id: Date.now() };
      const newMessages = persistMessages([...messages, userMsg]);
      setMessages(newMessages);
      setIsTyping(true);

      try {
        const reply = await queryAI(
          text,
          dashboardContext,
          newMessages.slice(-20),
        );

        const botMsg = {
          role: 'assistant',
          content: reply,
          id: Date.now() + 1,
        };
        setMessages((prev) => persistMessages([...prev, botMsg]));
      } catch (err) {
        const errMsg = {
          role: 'assistant',
          content: `⚠️ ${err.message || 'Something went wrong. Please try again.'}`,
          id: Date.now() + 1,
          isError: true,
        };
        setMessages((prev) => persistMessages([...prev, errMsg]));
        toast.error(err.message || 'AI error');
      } finally {
        setIsTyping(false);
      }
    },
    [messages, dashboardContext],
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    writeLocal(STORAGE_KEY, []);
    toast.success('Chat cleared');
  }, []);

  const toggleChat = useCallback(() => setIsOpen((prev) => !prev), []);

  return { messages, isOpen, isTyping, sendMessage, clearChat, toggleChat };
}

import { useState, useCallback, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { chatApi } from '../query/api';

const INITIAL_MESSAGE_LIMIT = 5;
type MessagesByPartner = Record<number, ChatMessage[]>;

export function useChat() {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<MessagesByPartner>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeId == null) return;
    if (messages[activeId] !== undefined) {
      return;
    }
    let cancelled = false;
    setError(null);
    chatApi
      .getMessages(activeId, INITIAL_MESSAGE_LIMIT)
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setMessages((prev) => ({ ...prev, [activeId]: list }));
        }
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Failed to load messages');
      });
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  const sendMessage = useCallback(async (partnerId: number, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setSending(true);
    setError(null);

    const userMsg: ChatMessage = { role: 'user', text: trimmed };
    setMessages((prev) => ({
      ...prev,
      [partnerId]: [...(prev[partnerId] ?? []), userMsg],
    }));

    try {
      const { reply } = await chatApi.send({ partnerId, message: trimmed });
      const aiMsg: ChatMessage = { role: 'ai', text: reply };
      setMessages((prev) => ({
        ...prev,
        [partnerId]: [...(prev[partnerId] ?? []), aiMsg],
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send message');
      setMessages((prev) => ({
        ...prev,
        [partnerId]: (prev[partnerId] ?? []).slice(0, -1),
      }));
    } finally {
      setSending(false);
    }
  }, []);

  const activeMessages = activeId != null ? (messages[activeId] ?? []) : [];

  return {
    activeId,
    setActiveId,
    activeMessages,
    sendMessage,
    sending,
    error,
  };
}

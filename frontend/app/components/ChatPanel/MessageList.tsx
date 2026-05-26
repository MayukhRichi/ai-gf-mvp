import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import type { ChatMessage } from '../../types';

interface MessageListProps {
  messages: ChatMessage[];
  partnerName?: string;
}

export function MessageList({ messages, partnerName }: MessageListProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (listRef.current && messages.length > 0) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list message-list--empty">
        <p>Say hi to {partnerName ?? 'your partner'}.</p>
      </div>
    );
  }

  return (
    <ul
      ref={listRef}
      className="message-list"
      role="log"
      aria-label="Chat messages"
    >
      {messages.map((msg, i) => (
        <li
          key={i}
          className={`message-list__item message-list__item--${msg.role}`}
          role="listitem"
        >
          <span className="message-list__label" aria-hidden>
            {msg.role === 'user' ? 'You' : (partnerName ?? 'AI')}
          </span>
          <div className="message-list__text">
            <ReactMarkdown>{msg.text}</ReactMarkdown>
          </div>
        </li>
      ))}
    </ul>
  );
}

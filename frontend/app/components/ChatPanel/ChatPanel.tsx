import type { ChatMessage } from '../../types';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';

interface ChatPanelProps {
  partnerName: string;
  messages: ChatMessage[];
  onSend: (text: string) => void;
  sending?: boolean;
  error?: string | null;
}

export function ChatPanel({
  partnerName,
  messages,
  onSend,
  sending,
  error,
}: ChatPanelProps) {
  return (
    <section className="chat-panel" aria-label={`Chat with ${partnerName}`}>
      <header className="chat-panel__header">
        <h2 className="chat-panel__title">Chat with {partnerName}</h2>
      </header>
      {error && (
        <div className="chat-panel__error" role="alert">
          {error}
        </div>
      )}
      <MessageList messages={messages} partnerName={partnerName} />
      <MessageInput
        onSend={onSend}
        disabled={sending}
        placeholder={sending ? 'Waiting for reply…' : 'Type a message...'}
      />
    </section>
  );
}

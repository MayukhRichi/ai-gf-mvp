import type { Partner } from '../../types';

interface ChatheadItemProps {
  partner: Partner;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

export function ChatheadItem({
  partner,
  isActive,
  onSelect,
  onDelete,
  disabled,
}: ChatheadItemProps) {
  const initial = partner.name.slice(0, 1).toUpperCase();

  return (
    <div
      className={`chathead ${isActive ? 'chathead--active' : ''}`}
      data-testid={`chathead-${partner.id}`}
    >
      <button
        type="button"
        className="chathead__trigger"
        onClick={onSelect}
        disabled={disabled}
        aria-pressed={isActive}
        aria-label={`Chat with ${partner.name}`}
      >
        <span className="chathead__avatar" aria-hidden>
          {initial}
        </span>
        <span className="chathead__name">{partner.name}</span>
      </button>
      <button
        type="button"
        className="chathead__delete"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        disabled={disabled}
        aria-label={`Remove ${partner.name}`}
        title="Remove partner"
      >
        <span className="chathead__delete-icon" aria-hidden>
          ×
        </span>
      </button>
    </div>
  );
}

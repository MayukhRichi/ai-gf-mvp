import type { Partner } from '../../types';
import { ChatheadItem } from './ChatheadItem';

interface ChatheadListProps {
  partners: Partner[];
  activeId: number | null;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onAddNew?: () => void;
  loading?: boolean;
}

export function ChatheadList({
  partners,
  activeId,
  onSelect,
  onDelete,
  onAddNew,
  loading,
}: ChatheadListProps) {
  if (loading) {
    return (
      <div className="chathead-list chathead-list--loading">
        <span className="chathead-list__loading">Loading partners…</span>
      </div>
    );
  }

  return (
    <ul className="chathead-list" role="list" aria-label="Partners">
      {onAddNew != null && (
        <li className="chathead-list__item">
          <button
            type="button"
            className="chathead chathead--add-new"
            onClick={onAddNew}
            aria-label="Add new partner"
          >
            <span
              className="chathead__avatar chathead__avatar--add"
              aria-hidden
            >
              <span className="avatar-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </span>
            <span className="chathead__name">Add new</span>
          </button>
        </li>
      )}
      {partners.length === 0 && onAddNew == null ? (
        <li className="chathead-list__item chathead-list__item--empty">
          <p className="chathead-list__empty">No partners yet.</p>
        </li>
      ) : (
        partners.map((partner) => (
          <li key={partner.id} className="chathead-list__item">
            <ChatheadItem
              partner={partner}
              isActive={activeId === partner.id}
              onSelect={() => onSelect(partner.id)}
              onDelete={() => onDelete(partner.id)}
            />
          </li>
        ))
      )}
    </ul>
  );
}

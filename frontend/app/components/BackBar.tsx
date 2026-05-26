interface BackBarProps {
  onBack: () => void;
  title?: string;
}

export function BackBar({ onBack, title }: BackBarProps) {
  return (
    <div className="back-bar">
      <button
        type="button"
        className="back-bar__btn"
        onClick={onBack}
        aria-label="Go back"
      >
        <span className="back-bar__icon" aria-hidden>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </span>
      </button>
      {title != null && <span className="back-bar__title">{title}</span>}
    </div>
  );
}

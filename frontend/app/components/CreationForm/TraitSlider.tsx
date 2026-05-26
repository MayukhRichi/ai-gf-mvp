interface TraitSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const MIN = 0;
const MAX = 10;

export function TraitSlider({
  label,
  value,
  onChange,
  disabled,
}: TraitSliderProps) {
  const clamped = Math.min(MAX, Math.max(MIN, value));
  return (
    <div className="trait-slider">
      <div className="trait-slider__header">
        <label className="trait-slider__label">{label}</label>
        <span className="trait-slider__value" aria-live="polite">
          {clamped}
        </span>
      </div>
      <input
        type="range"
        min={MIN}
        max={MAX}
        value={clamped}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="trait-slider__input"
        aria-label={label}
      />
    </div>
  );
}

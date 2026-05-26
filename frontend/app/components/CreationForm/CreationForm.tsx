import { useState } from 'react';
import type { CreatePartnerPayload, Traits } from '../../types';
import { TraitSlider } from './TraitSlider';

interface CreationFormProps {
  onCreate: (payload: CreatePartnerPayload) => Promise<void>;
  disabled?: boolean;
}

const DEFAULT_TRAITS: Traits = {
  intelligence: 5,
  maturity: 5,
  warmth: 9,
  confidence: 7,
  playfulness: 9,
  sensuality: 7,
};

const TRAIT_KEYS: (keyof Traits)[] = [
  'intelligence',
  'maturity',
  'warmth',
  'confidence',
  'playfulness',
  'sensuality',
];

function traitLabel(key: keyof Traits): string {
  return key
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function CreationForm({ onCreate, disabled }: CreationFormProps) {
  const [name, setName] = useState('');
  const [traits, setTraits] = useState<Traits>({ ...DEFAULT_TRAITS });
  const [submitting, setSubmitting] = useState(false);

  const setTrait = (key: keyof Traits, value: number) => {
    setTraits((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || submitting || disabled) return;
    setSubmitting(true);
    try {
      await onCreate({
        name: trimmedName,
        traits: { ...traits },
      });
      setName('');
      setTraits({ ...DEFAULT_TRAITS });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="create-form">
      <div className="create-form__field">
        <label htmlFor="partner-name" className="create-form__label">
          Name
        </label>
        <input
          id="partner-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Partner name..."
          className="create-form__input"
          disabled={disabled}
          aria-label="Partner name"
        />
      </div>

      <div className="create-form__field">
        <span className="create-form__label">Personality</span>
        <div className="create-form__personality">
          <div className="trait-sliders">
            {TRAIT_KEYS.map((key) => (
              <TraitSlider
                key={key}
                label={traitLabel(key)}
                value={traits[key]}
                onChange={(v) => setTrait(key, v)}
                disabled={disabled}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="create-form__btn"
        disabled={!name.trim() || submitting || disabled}
        aria-label="Create partner"
      >
        {submitting ? 'Creating…' : 'Create'}
      </button>
    </form>
  );
}

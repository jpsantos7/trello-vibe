import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Phase, PhaseColor } from '../types';

interface PhaseEditModalProps {
  phase: Phase;
  onClose: () => void;
  onSave: (name: string, color: PhaseColor) => Promise<void>;
}

const colorOptions: { value: PhaseColor; label: string; color: string }[] = [
  { value: 'default', label: 'Default', color: 'transparent' },
  { value: 'success', label: 'Success (green)', color: 'var(--color-accent-success)' },
  { value: 'failed', label: 'Failed (red)', color: 'var(--color-accent-failed)' },
  { value: 'info', label: 'Info (cyan)', color: 'var(--color-accent-info)' },
];

export default function PhaseEditModal({ phase, onClose, onSave }: PhaseEditModalProps) {
  const [name, setName] = useState(phase.name);
  const [color, setColor] = useState<PhaseColor>(phase.color);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSave(name.trim(), color);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update phase');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-phase-title"
    >
      <div className="modal">
        <div className="modal__header">
          <h2 id="edit-phase-title" className="modal__title">
            Edit Phase
          </h2>
          <button className="modal__close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal__body">
            {error && (
              <div
                role="alert"
                style={{
                  padding: 'var(--space-md)',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid var(--color-danger)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-danger)',
                  marginBottom: 'var(--space-lg)',
                }}
              >
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="phase-name" className="form-label form-label--required">
                Phase Name
              </label>
              <input
                ref={nameInputRef}
                id="phase-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Technical Interview"
                required
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phase-color" className="form-label">
                Color Accent
              </label>
              <select
                id="phase-color"
                className="form-select"
                value={color}
                onChange={(e) => setColor(e.target.value as PhaseColor)}
              >
                {colorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    <span
                      className="color-swatch"
                      style={{ backgroundColor: option.color }}
                      aria-hidden="true"
                    />
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading || !name.trim()}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

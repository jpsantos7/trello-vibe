import { useState, useEffect, useRef, FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Candidate, Phase, PhaseColor } from '../types';
import { createCandidate, updateCandidate, deleteCandidate } from '../api/client';
import ConfirmDialog from './ConfirmDialog';

// Helper function to get color CSS variable
function getPhaseColorVar(color: PhaseColor): string {
  switch (color) {
    case 'success':
      return 'var(--color-accent-success)';
    case 'failed':
      return 'var(--color-accent-failed)';
    case 'info':
      return 'var(--color-accent-info)';
    case 'default':
    default:
      return 'transparent';
  }
}

interface CandidateModalProps {
  candidate: Candidate | null;
  phases: Phase[];
  defaultPhaseId?: string;
  onClose: () => void;
  onSuccess: (candidate: Candidate, action: 'create' | 'update' | 'delete') => void;
}

export default function CandidateModal({
  candidate,
  phases,
  defaultPhaseId,
  onClose,
  onSuccess,
}: CandidateModalProps) {
  const isEditing = Boolean(candidate);
  const [name, setName] = useState(candidate?.name || '');
  const [description, setDescription] = useState(candidate?.description || '');
  const [phaseId, setPhaseId] = useState(
    candidate?.phase_id || defaultPhaseId || phases[0]?.id || ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus trap and initial focus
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

  // Prevent background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!phaseId) {
      setError('Phase is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let resultCandidate: Candidate;
      if (isEditing && candidate) {
        resultCandidate = await updateCandidate(candidate.id, {
          name: name.trim(),
          description: description.trim(),
          phase_id: phaseId,
        });
        onSuccess(resultCandidate, 'update');
      } else {
        resultCandidate = await createCandidate({
          name: name.trim(),
          description: description.trim(),
          phase_id: phaseId,
        });
        onSuccess(resultCandidate, 'create');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save candidate');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!candidate) return;

    setLoading(true);
    setError(null);

    try {
      await deleteCandidate(candidate.id);
      onSuccess(candidate, 'delete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete candidate');
      setShowDeleteConfirm(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div
        className="modal-overlay"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal" ref={modalRef}>
          {/* Header */}
          <div className="modal__header">
            <h2 id="modal-title" className="modal__title">
              {isEditing ? 'Edit Candidate' : 'Add Candidate'}
            </h2>
            <button
              className="modal__close-btn"
              onClick={onClose}
              aria-label="Close modal"
              type="button"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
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

              {/* Name field */}
              <div className="form-group">
                <label htmlFor="candidate-name" className="form-label form-label--required">
                  Name
                </label>
                <input
                  ref={nameInputRef}
                  id="candidate-name"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ana Silva"
                  required
                  maxLength={200}
                  aria-required="true"
                  aria-invalid={!name.trim() && error ? 'true' : 'false'}
                />
              </div>

              {/* Phase select */}
              <div className="form-group">
                <label htmlFor="candidate-phase" className="form-label form-label--required">
                  Phase
                </label>
                <select
                  id="candidate-phase"
                  className="form-select"
                  value={phaseId}
                  onChange={(e) => setPhaseId(e.target.value)}
                  required
                  aria-required="true"
                >
                  {phases.map((phase) => (
                    <option key={phase.id} value={phase.id}>
                      <span
                        className="color-swatch"
                        style={{ backgroundColor: getPhaseColorVar(phase.color) }}
                        aria-hidden="true"
                      />
                      {phase.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description field */}
              <div className="form-group">
                <label htmlFor="candidate-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="candidate-description"
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="CV highlights, observations, notes..."
                  maxLength={5000}
                  rows={6}
                />
                <p className="u-text-sm u-text-tertiary u-mt-xs">
                  {description.length} / 5000 characters
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="modal__footer">
              {isEditing && (
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={loading}
                  style={{ marginRight: 'auto' }}
                >
                  Delete
                </button>
              )}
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
                {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Candidate'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <ConfirmDialog
          title="Delete Candidate"
          message={`Are you sure you want to delete "${candidate?.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          confirmVariant="danger"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          loading={loading}
        />
      )}
    </>
  );
}

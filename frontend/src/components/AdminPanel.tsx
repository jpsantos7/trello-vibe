import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Plus, ArrowLeft, ChevronUp, ChevronDown, Info, Check, X, Pencil, Trash2, LogOut, GripVertical } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Phase, PhaseColor } from '../types';
import { getBoard, createPhase, updatePhase, deletePhase, reorderPhases } from '../api/client';
import ConfirmDialog from './ConfirmDialog';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

// Helper function to get color CSS variable based on phase color
function getColorVar(color: PhaseColor): string {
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

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPhase, setEditingPhase] = useState<Phase | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingPhase, setDeletingPhase] = useState<Phase | null>(null);
  const [candidateCount, setCandidateCount] = useState<Record<string, number>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  // Drag sensors with keyboard support
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadPhases();
  }, []);

  async function loadPhases() {
    try {
      setLoading(true);
      setError(null);
      const data = await getBoard();
      setPhases(data.phases.sort((a, b) => a.order - b.order));

      // Count candidates per phase
      const counts: Record<string, number> = {};
      data.candidates.forEach((c) => {
        counts[c.phase_id] = (counts[c.phase_id] || 0) + 1;
      });
      setCandidateCount(counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load phases');
    } finally {
      setLoading(false);
    }
  }

  async function handleMoveUp(phase: Phase) {
    const index = phases.findIndex((p) => p.id === phase.id);
    if (index <= 0) return;

    // Store original for potential rollback
    const originalPhases = [...phases];

    const newPhases = [...phases];
    [newPhases[index - 1], newPhases[index]] = [newPhases[index], newPhases[index - 1]];

    // Update orders
    const reordered = newPhases.map((p, i) => ({ ...p, order: i }));
    setPhases(reordered);

    try {
      await reorderPhases({
        phases: reordered.map((p) => ({ id: p.id, order: p.order })),
      });
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setError('Failed to reorder phases');
      setTimeout(() => setError(null), 3000);
    }
  }

  async function handleMoveDown(phase: Phase) {
    const index = phases.findIndex((p) => p.id === phase.id);
    if (index < 0 || index >= phases.length - 1) return;

    // Store original for potential rollback
    const originalPhases = [...phases];

    const newPhases = [...phases];
    [newPhases[index], newPhases[index + 1]] = [newPhases[index + 1], newPhases[index]];

    // Update orders
    const reordered = newPhases.map((p, i) => ({ ...p, order: i }));
    setPhases(reordered);

    try {
      await reorderPhases({
        phases: reordered.map((p) => ({ id: p.id, order: p.order })),
      });
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setError('Failed to reorder phases');
      setTimeout(() => setError(null), 3000);
    }
  }

  async function handleDelete() {
    if (!deletingPhase) return;

    // Store original for potential rollback
    const originalPhases = [...phases];
    const phaseToDelete = deletingPhase;

    // Optimistically remove phase
    setPhases(prev => prev.filter(p => p.id !== phaseToDelete.id));
    setDeletingPhase(null);

    try {
      await deletePhase(phaseToDelete.id);
      // Reload to get updated candidate counts
      await loadPhases();
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setError(err instanceof Error ? err.message : 'Failed to delete phase');
      setTimeout(() => setError(null), 3000);
    }
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    const oldIndex = phases.findIndex((p) => p.id === active.id);
    const newIndex = phases.findIndex((p) => p.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    // Store original for potential rollback
    const originalPhases = [...phases];

    // Reorder phases
    const newPhases = [...phases];
    const [movedPhase] = newPhases.splice(oldIndex, 1);
    newPhases.splice(newIndex, 0, movedPhase);

    // Update orders
    const reordered = newPhases.map((p, i) => ({ ...p, order: i }));
    setPhases(reordered);

    // Announce to screen readers
    announceReorder(movedPhase.name, newIndex + 1);

    try {
      await reorderPhases({
        phases: reordered.map((p) => ({ id: p.id, order: p.order })),
      });
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setError('Failed to reorder phases');
      setTimeout(() => setError(null), 3000);
    }
  }

  function announceReorder(phaseName: string, newPosition: number) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = `${phaseName} moved to position ${newPosition}`;
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
  }

  if (loading) {
    return (
      <div className="board">
        <div className="board__empty">
          <div className="board__empty-icon">
            <Loader2 size={48} className="spinner" aria-hidden="true" />
          </div>
          <p>Loading phases...</p>
        </div>
      </div>
    );
  }

  const initialPhase = phases.find((p) => p.is_initial);
  const activePhase = activeId ? phases.find((p) => p.id === activeId) : null;
  const phaseIds = phases.map((p) => p.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <main className="board">
        {/* Header */}
        <header className="board__header">
          <div className="board__header-content">
            <h1 className="board__title">Manage Phases</h1>
            <div className="board__actions">
              <span className="board__user">
                Logged in as <strong>{user?.username}</strong>
              </span>
              <ThemeToggle />
              <button
                className="btn btn--primary"
                onClick={() => setIsCreating(true)}
              >
                <Plus size={18} aria-hidden="true" />
                Add Phase
              </button>
              <Link to="/" className="btn btn--secondary">
                <ArrowLeft size={18} aria-hidden="true" />
                Back to Board
              </Link>
              <button
                onClick={logout}
                className="btn btn--secondary"
                aria-label="Logout"
              >
                <LogOut size={18} aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            style={{
              padding: 'var(--space-md)',
              backgroundColor: 'var(--color-danger)',
              color: 'white',
              textAlign: 'center',
            }}
          >
            {error}
            <button
              onClick={() => setError(null)}
              style={{
                marginLeft: 'var(--space-md)',
                background: 'white',
                color: 'var(--color-danger)',
                border: 'none',
                padding: '0.25rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Phases table */}
        <div style={{ padding: 'var(--space-xl)', maxWidth: '72rem', margin: '0 auto' }}>
          <div
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              overflow: 'hidden',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 600 }}>
                    Order
                  </th>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 600 }}>
                    Phase Name
                  </th>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 600 }}>
                    Candidates
                  </th>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 600 }}>
                    Color
                  </th>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 600 }}>
                    Type
                  </th>
                  <th style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <SortableContext items={phaseIds} strategy={verticalListSortingStrategy}>
                <tbody>
                  {phases.map((phase, index) => (
                    <SortablePhaseRow
                      key={phase.id}
                      phase={phase}
                      index={index}
                      totalPhases={phases.length}
                      editingPhase={editingPhase}
                      candidateCount={candidateCount}
                      onMoveUp={handleMoveUp}
                      onMoveDown={handleMoveDown}
                      onEdit={setEditingPhase}
                      onDelete={setDeletingPhase}
                      onSaveEdit={async (name) => {
                        // Store original for potential rollback
                        const originalPhases = [...phases];

                        // Optimistically update
                        setPhases(prev => prev.map(p =>
                          p.id === phase.id ? { ...p, name } : p
                        ));
                        setEditingPhase(null);

                        try {
                          await updatePhase(phase.id, { name });
                        } catch (err) {
                          // Revert on error
                          setPhases(originalPhases);
                          setError('Failed to update phase');
                          setTimeout(() => setError(null), 3000);
                        }
                      }}
                      onCancelEdit={() => setEditingPhase(null)}
                      onColorChange={async (color) => {
                        // Store original for potential rollback
                        const originalPhases = [...phases];

                        // Optimistically update
                        setPhases(prev => prev.map(p =>
                          p.id === phase.id ? { ...p, color } : p
                        ));

                        try {
                          await updatePhase(phase.id, { color });
                        } catch (err) {
                          // Revert on error
                          setPhases(originalPhases);
                          setError('Failed to update phase color');
                          setTimeout(() => setError(null), 3000);
                        }
                      }}
                    />
                  ))}
                </tbody>
              </SortableContext>
            </table>
          </div>

          {/* Info box */}
          <div
            style={{
              marginTop: 'var(--space-lg)',
              padding: 'var(--space-lg)',
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
              <Info size={16} aria-hidden="true" />
              About Phases
            </h3>
            <ul style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', paddingLeft: '1.5rem' }}>
              <li>
                The <strong>initial phase</strong> ({initialPhase?.name || 'Applied'}) cannot be deleted.
              </li>
              <li>When you delete a phase, all its candidates are moved to the initial phase.</li>
              <li>Reorder phases using the ↑↓ arrows or drag-and-drop with the grip handle.</li>
            </ul>
          </div>
        </div>
      </main>

      {/* Create phase modal */}
      {isCreating && (
        <PhaseCreateModal
          existingPhases={phases}
          onClose={() => setIsCreating(false)}
          onSuccess={async () => {
            setIsCreating(false);
            // Reload phases to get the newly created phase with correct ID
            await loadPhases();
          }}
        />
      )}

      {/* Delete confirmation */}
      {deletingPhase && (
        <ConfirmDialog
          title="Delete Phase"
          message={`Are you sure you want to delete "${deletingPhase.name}"?`}
          warning={
            candidateCount[deletingPhase.id]
              ? `${candidateCount[deletingPhase.id]} candidate(s) will be moved to "${initialPhase?.name}".`
              : undefined
          }
          confirmLabel="Delete Phase"
          confirmVariant="danger"
          onConfirm={handleDelete}
          onCancel={() => setDeletingPhase(null)}
        />
      )}

      {/* Drag overlay */}
      <DragOverlay>
        {activePhase ? (
          <div
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
              borderLeft: `4px solid ${getColorVar(activePhase.color)}`,
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-md)',
              boxShadow: 'var(--shadow-lg)',
              opacity: 0.95,
              cursor: 'grabbing',
            }}
          >
            <strong>{activePhase.name}</strong>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// Sortable phase row component
interface SortablePhaseRowProps {
  phase: Phase;
  index: number;
  totalPhases: number;
  editingPhase: Phase | null;
  candidateCount: Record<string, number>;
  onMoveUp: (phase: Phase) => void;
  onMoveDown: (phase: Phase) => void;
  onEdit: (phase: Phase) => void;
  onDelete: (phase: Phase) => void;
  onSaveEdit: (name: string) => void;
  onCancelEdit: () => void;
  onColorChange: (color: PhaseColor) => void;
}

function SortablePhaseRow({
  phase,
  index,
  totalPhases,
  editingPhase,
  candidateCount,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
  onSaveEdit,
  onCancelEdit,
  onColorChange,
}: SortablePhaseRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: phase.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={{
        ...style,
        borderTop: '1px solid var(--color-border)',
        borderLeft: `4px solid ${getColorVar(phase.color)}`,
      }}
    >
      <td style={{ padding: 'var(--space-md)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-xs)',
            flexWrap: 'nowrap'
          }}
        >
          <button
            {...attributes}
            {...listeners}
            className="btn btn--ghost btn--icon"
            style={{
              cursor: isDragging ? 'grabbing' : 'grab',
            }}
            aria-label="Drag to reorder"
            title="Drag to reorder"
          >
            <GripVertical size={16} aria-hidden="true" />
          </button>
          <button
            className="btn btn--ghost btn--icon"
            onClick={() => onMoveUp(phase)}
            disabled={index === 0}
            aria-label="Move phase up"
            title="Move up"
          >
            <ChevronUp size={16} aria-hidden="true" />
          </button>
          <button
            className="btn btn--ghost btn--icon"
            onClick={() => onMoveDown(phase)}
            disabled={index === totalPhases - 1}
            aria-label="Move phase down"
            title="Move down"
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      </td>
      <td style={{ padding: 'var(--space-md)' }}>
        {editingPhase?.id === phase.id ? (
          <PhaseEditForm
            phase={phase}
            onSave={onSaveEdit}
            onCancel={onCancelEdit}
          />
        ) : (
          <span style={{ fontWeight: 500 }}>{phase.name}</span>
        )}
      </td>
      <td style={{ padding: 'var(--space-md)', color: 'var(--color-text-secondary)' }}>
        {candidateCount[phase.id] || 0}
      </td>
      <td style={{ padding: 'var(--space-md)' }}>
        {editingPhase?.id === phase.id ? (
          <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            Editing...
          </span>
        ) : (
          <PhaseColorSelector
            phase={phase}
            onColorChange={onColorChange}
          />
        )}
      </td>
      <td style={{ padding: 'var(--space-md)' }}>
        {phase.is_initial && (
          <span
            style={{
              display: 'inline-block',
              padding: '0.125rem 0.5rem',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: 'var(--color-primary)',
              fontSize: '0.75rem',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)',
              textTransform: 'uppercase',
            }}
          >
            Initial
          </span>
        )}
      </td>
      <td style={{ padding: 'var(--space-md)' }}>
        <div
          className="cluster"
          style={{ '--gap': 'var(--space-xs)', justifyContent: 'flex-end' } as any}
        >
          {editingPhase?.id !== phase.id && (
            <>
              <button
                className="btn btn--secondary"
                onClick={() => onEdit(phase)}
                aria-label={`Edit ${phase.name}`}
              >
                <Pencil size={16} aria-hidden="true" />
                Edit
              </button>
              {!phase.is_initial && (
                <button
                  className="btn btn--secondary u-color-danger"
                  onClick={() => onDelete(phase)}
                  aria-label={`Delete ${phase.name}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

// Phase edit form (inline)
function PhaseEditForm({
  phase,
  onSave,
  onCancel,
}: {
  phase: Phase;
  onSave: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(phase.name);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSave(name.trim());
      }}
      style={{ display: 'flex', gap: 'var(--space-xs)' }}
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="form-input"
        style={{ flex: 1 }}
        autoFocus
        required
      />
      <button type="submit" className="btn btn--primary btn--icon" aria-label="Save">
        <Check size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn--secondary btn--icon"
        onClick={onCancel}
        aria-label="Cancel"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </form>
  );
}

// Phase create modal
function PhaseCreateModal({
  existingPhases,
  onClose,
  onSuccess,
}: {
  existingPhases: Phase[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const maxOrder = Math.max(...existingPhases.map((p) => p.order), -1);
      await createPhase({
        name: name.trim(),
        order: maxOrder + 1,
        is_initial: false,
        color: 'default',
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create phase');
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
      aria-labelledby="create-phase-title"
    >
      <div className="modal">
        <div className="modal__header">
          <h2 id="create-phase-title" className="modal__title">
            Add New Phase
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
                id="phase-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Technical Interview"
                required
                autoFocus
                maxLength={100}
              />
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
              {loading ? 'Creating...' : 'Create Phase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Phase color selector component
function PhaseColorSelector({
  phase,
  onColorChange,
}: {
  phase: Phase;
  onColorChange: (color: PhaseColor) => void;
}) {
  const colorOptions: { value: PhaseColor; label: string; colorVar: string }[] = [
    { value: 'default', label: 'Default', colorVar: 'transparent' },
    { value: 'success', label: 'Success (green)', colorVar: 'var(--color-accent-success)' },
    { value: 'failed', label: 'Failed (red)', colorVar: 'var(--color-accent-failed)' },
    { value: 'info', label: 'Info (cyan)', colorVar: 'var(--color-accent-info)' },
  ];

  const currentColor = colorOptions.find((opt) => opt.value === phase.color) || colorOptions[0];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
      <div
        style={{
          width: '1rem',
          height: '1rem',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: currentColor.colorVar,
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
      <select
        className="form-select"
        value={phase.color}
        onChange={(e) => onColorChange(e.target.value as PhaseColor)}
        style={{
          fontSize: '0.875rem',
          padding: 'var(--space-xs) var(--space-sm)',
          minWidth: '8rem',
        }}
        aria-label={`Color for ${phase.name}`}
      >
        {colorOptions.map((option) => (
          <option key={option.value} value={option.value}>
            <span
              className="color-swatch"
              style={{ backgroundColor: option.colorVar }}
              aria-hidden="true"
            />
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

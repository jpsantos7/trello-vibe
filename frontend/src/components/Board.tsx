import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Loader2, AlertTriangle, Settings, LogOut } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Candidate, Phase } from '../types';
import { getBoard, updateCandidate, updatePhase, deletePhase } from '../api/client';
import Column from './Column';
import Card from './Card';
import CandidateModal from './CandidateModal';
import ThemeToggle from './ThemeToggle';
import ConfirmDialog from './ConfirmDialog';
import PhaseEditModal from './PhaseEditModal';
import { useAuth } from '../context/AuthContext';

export default function Board() {
  const { user, logout } = useAuth();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createPhaseId, setCreatePhaseId] = useState<string | null>(null);
  const [editingPhase, setEditingPhase] = useState<Phase | null>(null);
  const [deletingPhase, setDeletingPhase] = useState<Phase | null>(null);

  // Drag to scroll
  const columnsRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const DRAG_THRESHOLD = 5; // Pixels before considering it a drag

  // Drag sensors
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

  // Fetch board data
  useEffect(() => {
    loadBoard();
  }, []);

  async function loadBoard() {
    try {
      setLoading(true);
      setError(null);
      const data = await getBoard();
      setPhases(data.phases.sort((a, b) => a.order - b.order));
      setCandidates(data.candidates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load board');
    } finally {
      setLoading(false);
    }
  }

  // Filter candidates by search
  const filteredCandidates = useMemo(() => {
    if (!searchQuery.trim()) return candidates;
    const query = searchQuery.toLowerCase();
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
    );
  }, [candidates, searchQuery]);

  // Group candidates by phase
  const candidatesByPhase = useMemo(() => {
    const grouped: Record<string, Candidate[]> = {};
    filteredCandidates.forEach((candidate) => {
      if (!grouped[candidate.phase_id]) {
        grouped[candidate.phase_id] = [];
      }
      grouped[candidate.phase_id].push(candidate);
    });

    // Sort by order within each phase
    Object.keys(grouped).forEach((phaseId) => {
      grouped[phaseId].sort((a, b) => a.order - b.order);
    });

    return grouped;
  }, [filteredCandidates]);

  // Drag handlers
  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const candidateId = active.id as string;
    const candidate = candidates.find((c) => c.id === candidateId);
    if (!candidate) return;

    // Determine target phase ID and insertion position
    // Check if dropping over a card (sortable) or column (droppable)
    let targetPhaseId: string;
    let newOrder: number;

    if (over.data.current?.sortable) {
      // Dropping over/between cards in a sortable list
      targetPhaseId = over.data.current.sortable.containerId as string;
      const overIndex = over.data.current.sortable.index;

      const targetCandidates = candidatesByPhase[targetPhaseId] || [];

      if (candidate.phase_id === targetPhaseId) {
        // Reordering within same column
        const oldIndex = targetCandidates.findIndex((c) => c.id === candidateId);

        if (oldIndex === overIndex) {
          // No change in position
          return;
        }

        // Calculate new order based on insertion position
        newOrder = overIndex;
      } else {
        // Moving to different column at specific position
        newOrder = overIndex;
      }
    } else {
      // Dropping on column itself (empty area or column header)
      targetPhaseId = over.id as string;
      const targetCandidates = candidatesByPhase[targetPhaseId] || [];

      // Append to end if same phase, otherwise no change
      if (candidate.phase_id === targetPhaseId) {
        return; // Already in same phase, no position specified
      }

      newOrder = targetCandidates.length;
    }

    // Find target phase to ensure it exists
    const targetPhase = phases.find((p) => p.id === targetPhaseId);
    if (!targetPhase) return;

    // Optimistic update
    const originalCandidates = [...candidates];

    // Update local state with new position
    setCandidates((prev) => {
      // Remove candidate from old position
      const withoutCandidate = prev.filter((c) => c.id !== candidateId);

      // Get candidates in target phase (excluding the moving one)
      const targetPhaseCandidates = withoutCandidate
        .filter((c) => c.phase_id === targetPhaseId)
        .sort((a, b) => a.order - b.order);

      // Insert at new position
      targetPhaseCandidates.splice(newOrder, 0, {
        ...candidate,
        phase_id: targetPhaseId,
        order: newOrder,
      });

      // Reorder all candidates in target phase
      const reorderedTargetCandidates = targetPhaseCandidates.map((c, idx) => ({
        ...c,
        order: idx,
      }));

      // Combine with candidates from other phases
      const otherPhaseCandidates = withoutCandidate.filter(
        (c) => c.phase_id !== targetPhaseId
      );

      return [...otherPhaseCandidates, ...reorderedTargetCandidates];
    });

    // Announce to screen readers
    announceMove(candidate.name, targetPhase.name);

    // Send API request
    try {
      await updateCandidate(candidateId, {
        phase_id: targetPhaseId,
        order: newOrder,
      });

      // Celebrate if moved to "Hired" phase! 🎉
      if (targetPhase.name.toLowerCase() === 'hired') {
        triggerConfetti();
      }
      // Optimistic update is sufficient - no reload needed!
    } catch (err) {
      // Revert on error
      setCandidates(originalCandidates);
      setError('Failed to move candidate');
      setTimeout(() => setError(null), 3000);
    }
  }

  function announceMove(candidateName: string, phaseName: string) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = `${candidateName} moved to ${phaseName}`;
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
  }

  function triggerConfetti() {
    // Respect user's motion preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Tasteful confetti animation
    const count = 100;
    const defaults = {
      origin: { y: 0.6 },
      zIndex: 2000,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    // Fire confetti with slight variations for more natural look
    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });

    fire(0.2, {
      spread: 60,
    });

    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  }

  function handleCandidateClick(candidate: Candidate) {
    setEditingCandidate(candidate);
    setIsCreating(false);
  }

  function handleAddCandidate(phaseId: string) {
    setCreatePhaseId(phaseId);
    setEditingCandidate(null);
    setIsCreating(true);
  }

  function handleCloseModal() {
    setEditingCandidate(null);
    setIsCreating(false);
    setCreatePhaseId(null);
  }

  function handleCandidateUpdate(candidate: Candidate, action: 'create' | 'update' | 'delete') {
    if (action === 'create') {
      // Add new candidate to state
      setCandidates(prev => [...prev, candidate]);
    } else if (action === 'update') {
      // Update existing candidate in state
      setCandidates(prev => prev.map(c => c.id === candidate.id ? candidate : c));
    } else if (action === 'delete') {
      // Remove candidate from state
      setCandidates(prev => prev.filter(c => c.id !== candidate.id));
    }
    handleCloseModal();
  }

  function handleEditPhase(phase: Phase) {
    setEditingPhase(phase);
  }

  function handleDeletePhase(phase: Phase) {
    setDeletingPhase(phase);
  }

  async function handleConfirmDeletePhase() {
    if (!deletingPhase) return;

    // Store original for potential rollback
    const originalPhases = [...phases];
    const originalCandidates = [...candidates];
    const initialPhase = phases.find(p => p.is_initial);

    if (!initialPhase) {
      setError('No initial phase found');
      setDeletingPhase(null);
      return;
    }

    // Optimistic update: remove phase and move candidates to initial phase
    setPhases(prev => prev.filter(p => p.id !== deletingPhase.id));
    setCandidates(prev => prev.map(c =>
      c.phase_id === deletingPhase.id ? { ...c, phase_id: initialPhase.id } : c
    ));
    setDeletingPhase(null);

    try {
      await deletePhase(deletingPhase.id);
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setCandidates(originalCandidates);
      setError(err instanceof Error ? err.message : 'Failed to delete phase');
      setTimeout(() => setError(null), 3000);
    }
  }

  async function handleSavePhase(name: string, color: string) {
    if (!editingPhase) return;

    // Store original for potential rollback
    const originalPhases = [...phases];

    // Optimistic update
    setPhases(prev => prev.map(p =>
      p.id === editingPhase.id ? { ...p, name, color: color as PhaseColor } : p
    ));
    setEditingPhase(null);

    try {
      await updatePhase(editingPhase.id, { name, color });
    } catch (err) {
      // Revert on error
      setPhases(originalPhases);
      setError(err instanceof Error ? err.message : 'Failed to update phase');
      setTimeout(() => setError(null), 3000);
    }
  }

  const activeDragCandidate = activeId
    ? candidates.find((c) => c.id === activeId)
    : null;

  const activeDragPhase = activeDragCandidate
    ? phases.find((p) => p.id === activeDragCandidate.phase_id)
    : null;

  // Drag to scroll handlers
  function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    // Only start drag on the board background, not on interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, [role="listitem"], .card')) {
      return;
    }

    if (!columnsRef.current) return;
    setIsMouseDown(true);
    setStartX(e.pageX - columnsRef.current.offsetLeft);
    setScrollLeft(columnsRef.current.scrollLeft);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!isMouseDown || !columnsRef.current) return;

    const x = e.pageX - columnsRef.current.offsetLeft;
    const distance = Math.abs(x - startX);

    // Only start dragging after exceeding threshold
    if (!isDragging && distance > DRAG_THRESHOLD) {
      setIsDragging(true);
    }

    if (isDragging) {
      e.preventDefault();
      const walk = (x - startX) * 1.5; // Scroll speed multiplier
      columnsRef.current.scrollLeft = scrollLeft - walk;
    }
  }

  function handleMouseUp() {
    setIsMouseDown(false);
    setIsDragging(false);
  }

  function handleMouseLeave() {
    setIsMouseDown(false);
    setIsDragging(false);
  }

  if (loading) {
    return (
      <div className="board">
        <div className="board__empty">
          <div className="board__empty-icon">
            <Loader2 size={48} className="spinner" aria-hidden="true" />
          </div>
          <p>Loading board...</p>
        </div>
      </div>
    );
  }

  if (error && phases.length === 0) {
    return (
      <div className="board">
        <div className="board__empty">
          <div className="board__empty-icon">
            <AlertTriangle size={48} aria-hidden="true" />
          </div>
          <p>{error}</p>
          <button className="btn btn--primary" onClick={loadBoard}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <main className="board">
        {/* Header */}
        <header className="board__header">
          <div className="board__header-content">
            <h1 className="board__title">
              Recruitment Board
              <span className="board__count">{candidates.length} candidates</span>
            </h1>

            <input
              type="search"
              className="board__search"
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search candidates"
            />

            <div className="board__actions">
              <span className="board__user">
                Logged in as <strong>{user?.username}</strong>
              </span>
              <ThemeToggle />
              <Link to="/admin" className="btn btn--secondary">
                <Settings size={18} aria-hidden="true" />
                Manage Phases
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
          </div>
        )}

        {/* Columns */}
        <div
          ref={columnsRef}
          className="board__columns"
          data-dragging={isDragging}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {phases.map((phase) => (
            <Column
              key={phase.id}
              phase={phase}
              candidates={candidatesByPhase[phase.id] || []}
              onCandidateClick={handleCandidateClick}
              onAddCandidate={() => handleAddCandidate(phase.id)}
              onEditPhase={handleEditPhase}
              onDeletePhase={handleDeletePhase}
            />
          ))}
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {activeDragCandidate ? (
            <Card
              candidate={activeDragCandidate}
              isDragging
              phaseColor={activeDragPhase?.color}
            />
          ) : null}
        </DragOverlay>
      </main>

      {/* Candidate modal */}
      {(editingCandidate || isCreating) && (
        <CandidateModal
          candidate={editingCandidate}
          phases={phases}
          defaultPhaseId={createPhaseId || undefined}
          onClose={handleCloseModal}
          onSuccess={handleCandidateUpdate}
        />
      )}

      {/* Phase edit modal */}
      {editingPhase && (
        <PhaseEditModal
          phase={editingPhase}
          onClose={() => setEditingPhase(null)}
          onSave={handleSavePhase}
        />
      )}

      {/* Delete phase confirmation */}
      {deletingPhase && (
        <ConfirmDialog
          title="Delete Phase"
          message={`Are you sure you want to delete "${deletingPhase.name}"?`}
          warning={
            candidatesByPhase[deletingPhase.id]?.length
              ? `${candidatesByPhase[deletingPhase.id].length} candidate(s) will be moved to the initial phase.`
              : undefined
          }
          confirmLabel="Delete Phase"
          confirmVariant="danger"
          onConfirm={handleConfirmDeletePhase}
          onCancel={() => setDeletingPhase(null)}
        />
      )}
    </DndContext>
  );
}

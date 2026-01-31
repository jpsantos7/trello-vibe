import { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronDown, MoreHorizontal, Plus, Pencil, Trash2 } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Candidate, Phase } from '../types';
import Card from './Card';

interface ColumnProps {
  phase: Phase;
  candidates: Candidate[];
  onCandidateClick: (candidate: Candidate) => void;
  onAddCandidate: () => void;
  onEditPhase?: (phase: Phase) => void;
  onDeletePhase?: (phase: Phase) => void;
}

export default function Column({
  phase,
  candidates,
  onCandidateClick,
  onAddCandidate,
  onEditPhase,
  onDeletePhase,
}: ColumnProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { setNodeRef, isOver } = useDroppable({
    id: phase.id,
  });

  const candidateIds = candidates.map((c) => c.id);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMenuOpen]);

  // Close dropdown on Escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isMenuOpen]);

  const handleEditPhase = () => {
    setIsMenuOpen(false);
    onEditPhase?.(phase);
  };

  const handleDeletePhase = () => {
    setIsMenuOpen(false);
    onDeletePhase?.(phase);
  };

  return (
    <section
      ref={setNodeRef}
      className="column"
      data-drag-over={isOver}
      data-collapsed={isCollapsed}
      data-color={phase.color}
      aria-label={`${phase.name} phase with ${candidates.length} candidates`}
    >
      {/* Header */}
      <div className="column__header">
        <div className="column__header-top">
          <button
            className="column__collapse-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand column' : 'Collapse column'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? (
              <ChevronRight size={16} aria-hidden="true" />
            ) : (
              <ChevronDown size={16} aria-hidden="true" />
            )}
          </button>

          <div className="column__title-wrapper">
            <h2 className="column__title">{phase.name}</h2>
            <span className="column__badge" aria-label={`${candidates.length} candidates`}>
              {candidates.length}
            </span>
            {phase.is_initial && (
              <span className="column__initial-tag" aria-label="Initial phase">
                Initial
              </span>
            )}
          </div>

          <div className="column__menu" ref={menuRef}>
            <button
              className="column__menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Column menu"
              aria-haspopup="true"
              aria-expanded={isMenuOpen}
              title="More options"
            >
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>

            {isMenuOpen && (
              <div className="column__menu-dropdown" role="menu">
                <button
                  className="column__menu-option"
                  onClick={handleEditPhase}
                  role="menuitem"
                  type="button"
                >
                  <Pencil size={16} aria-hidden="true" />
                  Edit Phase
                </button>
                {!phase.is_initial && (
                  <button
                    className="column__menu-option danger"
                    onClick={handleDeletePhase}
                    role="menuitem"
                    type="button"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Delete Phase
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          className="column__add-btn"
          onClick={onAddCandidate}
          aria-label={`Add candidate to ${phase.name}`}
        >
          <Plus size={16} aria-hidden="true" />
          Add Candidate
        </button>
      </div>

      {/* Cards */}
      {!isCollapsed && (
        <SortableContext
          items={candidateIds}
          strategy={verticalListSortingStrategy}
          id={phase.id}
        >
          <div
            className="column__cards"
            role="list"
            aria-label={`Candidates in ${phase.name}`}
          >
            {candidates.length === 0 ? (
              <div className="column__cards--empty" role="listitem">
                No candidates
              </div>
            ) : (
              candidates.map((candidate) => (
                <Card
                  key={candidate.id}
                  candidate={candidate}
                  onClick={() => onCandidateClick(candidate)}
                  phaseColor={phase.color}
                />
              ))
            )}
          </div>
        </SortableContext>
      )}
    </section>
  );
}

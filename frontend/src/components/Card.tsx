import { GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Candidate, PhaseColor } from '../types';

interface CardProps {
  candidate: Candidate;
  onClick?: () => void;
  isDragging?: boolean;
  phaseColor?: PhaseColor;
}

export default function Card({ candidate, onClick, isDragging = false, phaseColor }: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: candidate.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get initials for avatar
  const initials = candidate.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const isBeingDragged = isDragging || isSortableDragging;

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="card"
      data-dragging={isBeingDragged}
      data-color={phaseColor}
      onClick={onClick}
      role="listitem"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`${candidate.name}. ${candidate.description || 'No description'}. Press Enter to edit.`}
    >
      {/* Drag handle */}
      <div
        className="card__drag-handle"
        {...attributes}
        {...listeners}
        aria-label="Drag to move candidate"
      >
        <GripVertical size={16} aria-hidden="true" />
      </div>

      {/* Content */}
      <div className="card__content">
        <div
          className="card__avatar"
          aria-hidden="true"
          style={{
            backgroundColor: getAvatarColor(candidate.name),
          }}
        >
          {initials}
        </div>

        <div className="card__body">
          <h3 className="card__name">{candidate.name}</h3>
          <p className="card__description">
            {candidate.description || ''}
          </p>
        </div>
      </div>
    </article>
  );
}

// Generate consistent color based on name
function getAvatarColor(name: string): string {
  const colors = [
    '#3b82f6', // blue
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#f59e0b', // amber
    '#10b981', // green
    '#06b6d4', // cyan
    '#6366f1', // indigo
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}

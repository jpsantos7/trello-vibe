import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DndContext } from '@dnd-kit/core'
import Column from '../Column'
import type { Candidate, Phase } from '../../types'

const mockPhase: Phase = {
  id: 'phase-1',
  name: 'Applied',
  order: 0,
  is_initial: true,
  color: 'default',
}

const mockCandidates: Candidate[] = [
  {
    id: '1',
    name: 'John Doe',
    description: 'Senior developer',
    phase_id: 'phase-1',
    order: 0,
  },
  {
    id: '2',
    name: 'Jane Smith',
    description: 'Frontend specialist',
    phase_id: 'phase-1',
    order: 1,
  },
]

describe('Column', () => {
  it('renders phase name and candidate count', () => {
    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={mockCandidates}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    expect(screen.getByText('Applied')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('shows initial tag for initial phase', () => {
    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    expect(screen.getByText('Initial')).toBeInTheDocument()
  })

  it('does not show initial tag for non-initial phase', () => {
    const nonInitialPhase = { ...mockPhase, is_initial: false }

    render(
      <DndContext>
        <Column
          phase={nonInitialPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    expect(screen.queryByText('Initial')).not.toBeInTheDocument()
  })

  it('renders all candidates', () => {
    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={mockCandidates}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith')).toBeInTheDocument()
  })

  it('shows empty state when no candidates', () => {
    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    expect(screen.getByText('No candidates')).toBeInTheDocument()
  })

  it('calls onAddCandidate when add button clicked', async () => {
    const user = userEvent.setup()
    const onAddCandidate = vi.fn()

    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={onAddCandidate}
        />
      </DndContext>
    )

    await user.click(screen.getByRole('button', { name: /add candidate/i }))

    expect(onAddCandidate).toHaveBeenCalledTimes(1)
  })

  it('toggles collapsed state when chevron clicked', async () => {
    const user = userEvent.setup()

    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={mockCandidates}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    // Initially expanded - candidates visible
    expect(screen.getByText('John Doe')).toBeInTheDocument()

    // Click to collapse
    await user.click(screen.getByRole('button', { name: /collapse column/i }))

    // Candidates should not be visible
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()

    // Click to expand
    await user.click(screen.getByRole('button', { name: /expand column/i }))

    // Candidates should be visible again
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('opens menu when menu button clicked', async () => {
    const user = userEvent.setup()

    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={vi.fn()}
          onDeletePhase={vi.fn()}
        />
      </DndContext>
    )

    // Menu should not be visible initially
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    // Click menu button
    await user.click(screen.getByRole('button', { name: /column menu/i }))

    // Menu should be visible
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /edit phase/i })).toBeInTheDocument()
  })

  it('calls onEditPhase when edit menu item clicked', async () => {
    const user = userEvent.setup()
    const onEditPhase = vi.fn()

    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={onEditPhase}
        />
      </DndContext>
    )

    // Open menu
    await user.click(screen.getByRole('button', { name: /column menu/i }))

    // Click edit
    await user.click(screen.getByRole('menuitem', { name: /edit phase/i }))

    expect(onEditPhase).toHaveBeenCalledWith(mockPhase)
  })

  it('shows delete option for non-initial phase', async () => {
    const user = userEvent.setup()
    const nonInitialPhase = { ...mockPhase, is_initial: false }

    render(
      <DndContext>
        <Column
          phase={nonInitialPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={vi.fn()}
          onDeletePhase={vi.fn()}
        />
      </DndContext>
    )

    await user.click(screen.getByRole('button', { name: /column menu/i }))

    expect(screen.getByRole('menuitem', { name: /delete phase/i })).toBeInTheDocument()
  })

  it('does not show delete option for initial phase', async () => {
    const user = userEvent.setup()

    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={vi.fn()}
          onDeletePhase={vi.fn()}
        />
      </DndContext>
    )

    await user.click(screen.getByRole('button', { name: /column menu/i }))

    expect(screen.queryByRole('menuitem', { name: /delete phase/i })).not.toBeInTheDocument()
  })

  it('calls onDeletePhase when delete menu item clicked', async () => {
    const user = userEvent.setup()
    const onDeletePhase = vi.fn()
    const nonInitialPhase = { ...mockPhase, is_initial: false }

    render(
      <DndContext>
        <Column
          phase={nonInitialPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={vi.fn()}
          onDeletePhase={onDeletePhase}
        />
      </DndContext>
    )

    // Open menu
    await user.click(screen.getByRole('button', { name: /column menu/i }))

    // Click delete
    await user.click(screen.getByRole('menuitem', { name: /delete phase/i }))

    expect(onDeletePhase).toHaveBeenCalledWith(nonInitialPhase)
  })

  it('closes menu when clicking outside', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={[]}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
          onEditPhase={vi.fn()}
        />
      </DndContext>
    )

    // Open menu
    await user.click(screen.getByRole('button', { name: /column menu/i }))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    // Click outside
    await user.click(container)

    // Menu should be closed
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('has proper accessibility attributes', () => {
    render(
      <DndContext>
        <Column
          phase={mockPhase}
          candidates={mockCandidates}
          onCandidateClick={vi.fn()}
          onAddCandidate={vi.fn()}
        />
      </DndContext>
    )

    const section = screen.getByRole('region', { name: /applied phase with 2 candidates/i })
    expect(section).toBeInTheDocument()
  })
})

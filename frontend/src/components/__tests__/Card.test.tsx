import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DndContext } from '@dnd-kit/core'
import Card from '../Card'
import type { Candidate } from '../../types'

const mockCandidate: Candidate = {
  id: '1',
  name: 'John Doe',
  description: 'Senior developer with 5 years experience',
  phase_id: 'phase-1',
  order: 0,
}

describe('Card', () => {
  it('renders candidate name and description', () => {
    render(
      <DndContext>
        <Card candidate={mockCandidate} />
      </DndContext>
    )

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Senior developer with 5 years experience')).toBeInTheDocument()
  })

  it('displays initials in avatar', () => {
    render(
      <DndContext>
        <Card candidate={mockCandidate} />
      </DndContext>
    )

    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('handles empty description', () => {
    const candidateNoDesc: Candidate = {
      ...mockCandidate,
      description: '',
    }

    render(
      <DndContext>
        <Card candidate={candidateNoDesc} />
      </DndContext>
    )

    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <DndContext>
        <Card candidate={mockCandidate} onClick={handleClick} />
      </DndContext>
    )

    const card = screen.getByRole('listitem')
    await user.click(card)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('calls onClick when Enter key is pressed', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <DndContext>
        <Card candidate={mockCandidate} onClick={handleClick} />
      </DndContext>
    )

    const card = screen.getByRole('listitem')
    card.focus()
    await user.keyboard('{Enter}')

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('calls onClick when Space key is pressed', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <DndContext>
        <Card candidate={mockCandidate} onClick={handleClick} />
      </DndContext>
    )

    const card = screen.getByRole('listitem')
    card.focus()
    await user.keyboard(' ')

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('has proper accessibility attributes', () => {
    render(
      <DndContext>
        <Card candidate={mockCandidate} />
      </DndContext>
    )

    const card = screen.getByRole('listitem')
    expect(card).toHaveAttribute('tabIndex', '0')
    expect(card).toHaveAttribute(
      'aria-label',
      'John Doe. Senior developer with 5 years experience. Press Enter to edit.'
    )
  })

  it('applies dragging state', () => {
    const { container } = render(
      <DndContext>
        <Card candidate={mockCandidate} isDragging={true} />
      </DndContext>
    )

    const card = container.querySelector('[data-dragging="true"]')
    expect(card).toBeInTheDocument()
  })

  it('handles single name initial', () => {
    const candidate: Candidate = {
      ...mockCandidate,
      name: 'Madonna',
    }

    render(
      <DndContext>
        <Card candidate={candidate} />
      </DndContext>
    )

    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('handles multiple word names', () => {
    const candidate: Candidate = {
      ...mockCandidate,
      name: 'Mary Jane Watson',
    }

    render(
      <DndContext>
        <Card candidate={candidate} />
      </DndContext>
    )

    // Should take first 2 initials
    expect(screen.getByText('MJ')).toBeInTheDocument()
  })
})

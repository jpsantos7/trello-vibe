import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CandidateModal from '../CandidateModal'
import type { Candidate, Phase } from '../../types'
import * as apiClient from '../../api/client'

vi.mock('../../api/client')

const mockPhases: Phase[] = [
  { id: 'phase-1', name: 'Applied', order: 0, is_initial: true, color: 'default' },
  { id: 'phase-2', name: 'Interview', order: 1, is_initial: false, color: 'default' },
]

const mockCandidate: Candidate = {
  id: '1',
  name: 'John Doe',
  description: 'Senior developer',
  phase_id: 'phase-1',
  order: 0,
}

describe('CandidateModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders create mode when no candidate provided', () => {
    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    expect(screen.getByText('Add Candidate')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create candidate/i })).toBeInTheDocument()
  })

  it('renders edit mode when candidate provided', () => {
    render(
      <CandidateModal
        candidate={mockCandidate}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    expect(screen.getByText('Edit Candidate')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })

  it('pre-fills form in edit mode', () => {
    render(
      <CandidateModal
        candidate={mockCandidate}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Senior developer')).toBeInTheDocument()
  })

  it('uses defaultPhaseId when creating new candidate', () => {
    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        defaultPhaseId="phase-2"
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    const select = screen.getByLabelText(/phase/i) as HTMLSelectElement
    expect(select.value).toBe('phase-2')
  })

  it('calls onClose when cancel button clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={onClose}
        onSuccess={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when close button clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={onClose}
        onSuccess={vi.fn()}
      />
    )

    await user.click(screen.getByLabelText(/close modal/i))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('creates new candidate successfully', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()
    const createdCandidate = { ...mockCandidate, id: 'new-id' }

    vi.mocked(apiClient.createCandidate).mockResolvedValue(createdCandidate)

    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />
    )

    await user.type(screen.getByLabelText(/name/i), 'New Candidate')
    await user.type(screen.getByLabelText(/description/i), 'Test description')
    await user.click(screen.getByRole('button', { name: /create candidate/i }))

    await waitFor(() => {
      expect(apiClient.createCandidate).toHaveBeenCalledWith({
        name: 'New Candidate',
        description: 'Test description',
        phase_id: 'phase-1',
      })
      expect(onSuccess).toHaveBeenCalledWith(createdCandidate, 'create')
    })
  })

  it('updates existing candidate successfully', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()
    const updatedCandidate = { ...mockCandidate, name: 'Updated Name' }

    vi.mocked(apiClient.updateCandidate).mockResolvedValue(updatedCandidate)

    render(
      <CandidateModal
        candidate={mockCandidate}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />
    )

    const nameInput = screen.getByLabelText(/name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Name')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(apiClient.updateCandidate).toHaveBeenCalledWith('1', {
        name: 'Updated Name',
        description: 'Senior developer',
        phase_id: 'phase-1',
      })
      expect(onSuccess).toHaveBeenCalledWith(updatedCandidate, 'update')
    })
  })

  it('shows delete confirmation when delete clicked', async () => {
    const user = userEvent.setup()

    render(
      <CandidateModal
        candidate={mockCandidate}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: /^delete$/i }))

    expect(screen.getByText(/delete candidate/i)).toBeInTheDocument()
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
  })

  it('deletes candidate when confirmed', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()

    vi.mocked(apiClient.deleteCandidate).mockResolvedValue()

    render(
      <CandidateModal
        candidate={mockCandidate}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />
    )

    // Open delete confirmation
    const initialDeleteButton = screen.getByRole('button', { name: /^delete$/i })
    await user.click(initialDeleteButton)

    // Wait for confirmation dialog to appear
    await waitFor(() => {
      expect(screen.getByText(/delete candidate/i)).toBeInTheDocument()
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
    })

    // Get the dialog and find the confirm button within it
    const dialogs = screen.getAllByRole('alertdialog')
    const confirmDialog = dialogs.find(d => d.textContent?.includes('Delete Candidate'))
    expect(confirmDialog).toBeDefined()

    // Find and click the confirm button
    const buttons = within(confirmDialog!).getAllByRole('button')
    const confirmButton = buttons.find(btn => btn.textContent === 'Delete' && btn.classList.contains('btn--danger'))
    expect(confirmButton).toBeDefined()

    await user.click(confirmButton!)

    await waitFor(() => {
      expect(apiClient.deleteCandidate).toHaveBeenCalledWith('1')
      expect(onSuccess).toHaveBeenCalledWith(mockCandidate, 'delete')
    }, { timeout: 3000 })
  })

  it('shows error when name is empty', async () => {
    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    // Manually submit the form since button is disabled when name is empty
    const form = screen.getByRole('dialog').querySelector('form')!
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Name is required')
    })
  })

  it('disables submit when name is empty', () => {
    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: /create candidate/i })).toBeDisabled()
  })

  it('shows character count for description', async () => {
    const user = userEvent.setup()

    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    const descriptionInput = screen.getByLabelText(/description/i)
    await user.type(descriptionInput, 'Test')

    expect(screen.getByText(/4 \/ 5000 characters/i)).toBeInTheDocument()
  })

  it('handles API errors gracefully', async () => {
    const user = userEvent.setup()

    vi.mocked(apiClient.createCandidate).mockRejectedValue(new Error('API Error'))

    render(
      <CandidateModal
        candidate={null}
        phases={mockPhases}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    )

    await user.type(screen.getByLabelText(/name/i), 'Test')
    await user.click(screen.getByRole('button', { name: /create candidate/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('API Error')
    })
  })
})

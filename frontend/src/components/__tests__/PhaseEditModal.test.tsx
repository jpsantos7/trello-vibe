import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PhaseEditModal from '../PhaseEditModal'
import type { Phase } from '../../types'

const mockPhase: Phase = {
  id: 'phase-1',
  name: 'Applied',
  order: 0,
  is_initial: true,
  color: 'default',
}

describe('PhaseEditModal', () => {
  it('renders with phase data pre-filled', async () => {
    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={vi.fn().mockResolvedValue(undefined)}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('Edit Phase')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Applied')).toBeInTheDocument()
      const select = screen.getByLabelText(/color accent/i) as HTMLSelectElement
      expect(select.value).toBe('default')
    })
  })

  it('calls onClose when cancel button clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={onClose}
        onSave={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when close button clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={onClose}
        onSave={vi.fn()}
      />
    )

    await user.click(screen.getByLabelText(/close modal/i))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onSave with updated values', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={onSave}
      />
    )

    const nameInput = screen.getByLabelText(/phase name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Phase')

    const colorSelect = screen.getByLabelText(/color accent/i)
    await user.selectOptions(colorSelect, 'success')

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith('Updated Phase', 'success')
    })
  })

  it('shows error when name is empty', async () => {
    const user = userEvent.setup()

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const nameInput = screen.getByLabelText(/phase name/i)
    await user.clear(nameInput)

    // Manually submit the form since button is disabled
    const form = screen.getByRole('dialog').querySelector('form')!
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Name is required')
    })
  })

  it('disables submit when name is empty', async () => {
    const user = userEvent.setup()

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />
    )

    const nameInput = screen.getByLabelText(/phase name/i)
    await user.clear(nameInput)

    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled()
  })

  it('shows all color options', () => {
    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />
    )

    const colorSelect = screen.getByLabelText(/color accent/i)
    const options = Array.from(colorSelect.querySelectorAll('option'))

    expect(options).toHaveLength(4)
    expect(options.map((o) => o.value)).toEqual(['default', 'success', 'failed', 'info'])
  })

  it('shows loading state during save', async () => {
    const user = userEvent.setup()
    let resolvePromise: () => void

    const onSave = vi.fn(() => new Promise<void>((resolve) => {
      resolvePromise = resolve
    }))

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={onSave}
      />
    )

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(screen.getByRole('button', { name: /saving.../i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled()

    resolvePromise!()
  })

  it('handles save errors', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockRejectedValue(new Error('Save failed'))

    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={onSave}
      />
    )

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Save failed')
    })
  })

  it('has proper accessibility attributes', () => {
    render(
      <PhaseEditModal
        phase={mockPhase}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />
    )

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby', 'edit-phase-title')
  })
})

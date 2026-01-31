import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfirmDialog from '../ConfirmDialog'

describe('ConfirmDialog', () => {
  const defaultProps = {
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
  }

  it('renders title and message', () => {
    render(<ConfirmDialog {...defaultProps} />)

    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument()
  })

  it('renders warning message when provided', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        warning="This action cannot be undone"
      />
    )

    expect(screen.getByText(/This action cannot be undone/)).toBeInTheDocument()
    expect(screen.getByRole('note')).toBeInTheDocument()
  })

  it('uses default button labels', () => {
    render(<ConfirmDialog {...defaultProps} />)

    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it('uses custom button labels', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        confirmLabel="Delete"
        cancelLabel="Keep"
      />
    )

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument()
  })

  it('calls onConfirm when confirm button clicked', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    render(<ConfirmDialog {...defaultProps} onConfirm={onConfirm} />)

    await user.click(screen.getByRole('button', { name: 'Confirm' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('calls onCancel when cancel button clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<ConfirmDialog {...defaultProps} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('calls onCancel when close button clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<ConfirmDialog {...defaultProps} onCancel={onCancel} />)

    await user.click(screen.getByLabelText('Close dialog'))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('calls onCancel when overlay clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<ConfirmDialog {...defaultProps} onCancel={onCancel} />)

    const overlay = screen.getByRole('alertdialog')
    await user.click(overlay)

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('shows loading state', () => {
    render(<ConfirmDialog {...defaultProps} loading={true} />)

    expect(screen.getByText('Processing...')).toBeInTheDocument()

    const confirmButton = screen.getByRole('button', { name: 'Processing...' })
    const cancelButton = screen.getByRole('button', { name: 'Cancel' })
    const closeButton = screen.getByLabelText('Close dialog')

    expect(confirmButton).toBeDisabled()
    expect(cancelButton).toBeDisabled()
    expect(closeButton).toBeDisabled()
  })

  it('applies danger variant to confirm button', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        confirmVariant="danger"
        confirmLabel="Delete"
      />
    )

    const confirmButton = screen.getByRole('button', { name: 'Delete' })
    expect(confirmButton).toHaveClass('btn--danger')
  })

  it('applies primary variant by default', () => {
    render(<ConfirmDialog {...defaultProps} />)

    const confirmButton = screen.getByRole('button', { name: 'Confirm' })
    expect(confirmButton).toHaveClass('btn--primary')
  })

  it('has proper accessibility attributes', () => {
    render(<ConfirmDialog {...defaultProps} />)

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby', 'confirm-title')
    expect(dialog).toHaveAttribute('aria-describedby', 'confirm-message')
  })
})

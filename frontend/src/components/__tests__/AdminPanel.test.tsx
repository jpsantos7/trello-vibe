import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import AdminPanel from '../AdminPanel'
import * as apiClient from '../../api/client'
import * as authContext from '../../context/AuthContext'

vi.mock('../../api/client')
vi.mock('../../context/AuthContext')

const mockLogout = vi.fn()

const mockBoardData = {
  phases: [
    { id: 'phase-1', name: 'Applied', order: 0, is_initial: true, color: 'default' as const },
    { id: 'phase-2', name: 'Interview', order: 1, is_initial: false, color: 'default' as const },
    { id: 'phase-3', name: 'Hired', order: 2, is_initial: false, color: 'success' as const },
  ],
  candidates: [
    { id: '1', name: 'John Doe', description: 'Dev', phase_id: 'phase-1', order: 0 },
    { id: '2', name: 'Jane Smith', description: 'Dev', phase_id: 'phase-1', order: 1 },
    { id: '3', name: 'Bob Wilson', description: 'Dev', phase_id: 'phase-2', order: 0 },
  ],
}

function renderAdminPanel() {
  return render(
    <BrowserRouter>
      <AdminPanel />
    </BrowserRouter>
  )
}

describe('AdminPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiClient.getBoard).mockResolvedValue(mockBoardData)
    vi.mocked(authContext.useAuth).mockReturnValue({
      user: { id: '1', username: 'testuser', email: 'test@example.com', created_at: '' },
      login: vi.fn(),
      register: vi.fn(),
      logout: mockLogout,
      isLoading: false,
      error: null,
      clearError: vi.fn(),
    })
  })

  it('shows loading state initially', () => {
    renderAdminPanel()

    expect(screen.getByText(/loading phases/i)).toBeInTheDocument()
  })

  it('loads and displays phases', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
      expect(screen.getByText('Interview')).toBeInTheDocument()
      expect(screen.getByText('Hired')).toBeInTheDocument()
    })
  })

  it('displays candidate counts per phase', async () => {
    renderAdminPanel()

    await waitFor(() => {
      const rows = screen.getAllByRole('row')
      expect(rows).toBeTruthy()
    })

    // Phase 1 has 2 candidates
    expect(screen.getByText('2')).toBeInTheDocument()
    // Phase 2 has 1 candidate
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('shows initial tag for initial phase', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Initial')).toBeInTheDocument()
    })
  })

  it('has link to board', async () => {
    renderAdminPanel()

    await waitFor(() => {
      const backLink = screen.getByRole('link', { name: /back to board/i })
      expect(backLink).toHaveAttribute('href', '/')
    })
  })

  it('opens create modal when add phase clicked', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /add phase/i }))

    expect(screen.getByText('Add New Phase')).toBeInTheDocument()
  })

  it('can edit phase inline', async () => {
    const user = userEvent.setup()
    vi.mocked(apiClient.updatePhase).mockResolvedValue(mockBoardData.phases[0])

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    const editButtons = screen.getAllByRole('button', { name: /edit/i })
    await user.click(editButtons[0])

    // Should show input field
    const input = screen.getByDisplayValue('Applied')
    expect(input).toBeInTheDocument()
  })

  it('can reorder phases', async () => {
    const user = userEvent.setup()
    vi.mocked(apiClient.reorderPhases).mockResolvedValue()

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    // Click move down on first phase
    const moveDownButtons = screen.getAllByLabelText(/move phase down/i)
    await user.click(moveDownButtons[0])

    await waitFor(() => {
      expect(apiClient.reorderPhases).toHaveBeenCalled()
    })
  })

  it('cannot delete initial phase', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    // The initial phase row should not have a delete button
    const rows = screen.getAllByRole('row')
    const initialRow = rows.find(row => row.textContent?.includes('Applied'))

    // Check that the delete button is not present in the initial phase row
    expect(initialRow?.textContent).not.toContain('Delete')
  })

  it('can delete non-initial phase', async () => {
    const user = userEvent.setup()
    vi.mocked(apiClient.deletePhase).mockResolvedValue()

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Interview')).toBeInTheDocument()
    })

    // Click delete on second phase (Interview)
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    await user.click(deleteButtons[0])

    // Confirmation dialog should appear
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()

    // Confirm deletion
    await user.click(screen.getByRole('button', { name: /delete phase/i }))

    await waitFor(() => {
      expect(apiClient.deletePhase).toHaveBeenCalledWith('phase-2')
    })
  })

  it('shows warning when deleting phase with candidates', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Interview')).toBeInTheDocument()
    })

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    await user.click(deleteButtons[0])

    // Should show warning about moving candidates
    expect(screen.getByText(/candidate\(s\) will be moved/i)).toBeInTheDocument()
  })

  it('displays info box about phases', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText(/about phases/i)).toBeInTheDocument()
      expect(screen.getByText(/cannot be deleted/i)).toBeInTheDocument()
    })
  })

  it('displays current user', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText(/logged in as/i)).toBeInTheDocument()
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })
  })

  it('calls logout when logout button clicked', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))

    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  it('has proper table structure', async () => {
    renderAdminPanel()

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument()
      expect(screen.getByText('Order')).toBeInTheDocument()
      expect(screen.getByText('Phase Name')).toBeInTheDocument()
      expect(screen.getByText('Candidates')).toBeInTheDocument()
      expect(screen.getByText('Color')).toBeInTheDocument()
      expect(screen.getByText('Type')).toBeInTheDocument()
      expect(screen.getByText('Actions')).toBeInTheDocument()
    })
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Board from '../Board'
import * as apiClient from '../../api/client'
import * as authContext from '../../context/AuthContext'

vi.mock('../../api/client')
vi.mock('../../context/AuthContext')

const mockLogout = vi.fn()

const mockBoardData = {
  phases: [
    { id: 'phase-1', name: 'Applied', order: 0, is_initial: true, color: 'default' as const },
    { id: 'phase-2', name: 'Interview', order: 1, is_initial: false, color: 'default' as const },
  ],
  candidates: [
    { id: '1', name: 'John Doe', description: 'Senior dev', phase_id: 'phase-1', order: 0 },
    { id: '2', name: 'Jane Smith', description: 'Frontend dev', phase_id: 'phase-1', order: 1 },
  ],
}

function renderBoard() {
  return render(
    <BrowserRouter>
      <Board />
    </BrowserRouter>
  )
}

describe('Board', () => {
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
    renderBoard()

    expect(screen.getByText(/loading board/i)).toBeInTheDocument()
  })

  it('loads and displays board data', async () => {
    renderBoard()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
      expect(screen.getByText('Interview')).toBeInTheDocument()
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
  })

  it('displays candidate count', async () => {
    renderBoard()

    await waitFor(() => {
      expect(screen.getByText(/2 candidates/i)).toBeInTheDocument()
    })
  })

  it('displays current user', async () => {
    renderBoard()

    await waitFor(() => {
      expect(screen.getByText(/logged in as/i)).toBeInTheDocument()
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })
  })

  it('shows error state when board loading fails', async () => {
    vi.mocked(apiClient.getBoard).mockRejectedValue(new Error('Failed to load'))

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    })
  })

  it('retries loading when retry button clicked', async () => {
    const user = userEvent.setup()
    vi.mocked(apiClient.getBoard)
      .mockRejectedValueOnce(new Error('Failed'))
      .mockResolvedValueOnce(mockBoardData)

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText(/failed/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /retry/i }))

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })
  })

  it('filters candidates by search query', async () => {
    const user = userEvent.setup()

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/search candidates/i)
    await user.type(searchInput, 'John')

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument()
    })
  })

  it('has link to admin panel', async () => {
    renderBoard()

    await waitFor(() => {
      const adminLink = screen.getByRole('link', { name: /manage phases/i })
      expect(adminLink).toHaveAttribute('href', '/admin')
    })
  })

  it('calls logout when logout button clicked', async () => {
    const user = userEvent.setup()

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))

    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  it('shows add candidate button for each phase', async () => {
    renderBoard()

    await waitFor(() => {
      const addButtons = screen.getAllByRole('button', { name: /add candidate/i })
      expect(addButtons).toHaveLength(2) // One per phase
    })
  })

  it('opens candidate modal when add button clicked', async () => {
    const user = userEvent.setup()

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText('Applied')).toBeInTheDocument()
    })

    const addButtons = screen.getAllByRole('button', { name: /add candidate/i })
    await user.click(addButtons[0])

    // Modal title is different from button text
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText('Add Candidate', { selector: 'h2' })).toBeInTheDocument()
    })
  })

  it('opens candidate modal when clicking existing candidate', async () => {
    const user = userEvent.setup()

    renderBoard()

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    await user.click(screen.getByText('John Doe'))

    expect(screen.getByText('Edit Candidate')).toBeInTheDocument()
  })

  it('has proper header structure', async () => {
    renderBoard()

    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeInTheDocument()
      expect(screen.getByRole('main')).toBeInTheDocument()
      expect(screen.getByText('Recruitment Board')).toBeInTheDocument()
    })
  })
})

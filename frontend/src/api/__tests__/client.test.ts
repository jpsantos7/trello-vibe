import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  getBoard,
  createPhase,
  updatePhase,
  deletePhase,
  reorderPhases,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  getAuthToken,
  setAuthToken,
  clearAuthToken,
} from '../client'
import type { BoardData, Phase, Candidate } from '../../types'

// Mock fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = mockLocalStorage as any

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockReset()
    mockLocalStorage.getItem.mockReturnValue(null)
    mockLocalStorage.setItem.mockClear()
    mockLocalStorage.removeItem.mockClear()
  })

  afterEach(() => {
    mockFetch.mockReset()
  })

  describe('getBoard', () => {
    it('fetches board data successfully', async () => {
      const mockBoard: BoardData = {
        phases: [
          { id: 'p1', name: 'Applied', order: 0, is_initial: true },
        ],
        candidates: [
          { id: 'c1', name: 'John', description: 'Dev', phase_id: 'p1', order: 0 },
        ],
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockBoard,
      })

      const result = await getBoard()

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/board',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      )
      expect(result).toEqual(mockBoard)
    })

    it('throws APIError on failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ detail: 'Server error' }),
      })

      await expect(getBoard()).rejects.toThrow('Server error')
    })

    it('handles unknown error format', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => {
          throw new Error('Invalid JSON')
        },
      })

      await expect(getBoard()).rejects.toThrow('Unknown error')
    })
  })

  describe('Phase endpoints', () => {
    it('creates a phase successfully', async () => {
      const mockPhase: Phase = {
        id: 'p1',
        name: 'New Phase',
        order: 10,
        is_initial: false,
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockPhase,
      })

      const result = await createPhase({
        name: 'New Phase',
        order: 10,
        is_initial: false,
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/phases',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'New Phase', order: 10, is_initial: false }),
        })
      )
      expect(result).toEqual(mockPhase)
    })

    it('updates a phase successfully', async () => {
      const mockPhase: Phase = {
        id: 'p1',
        name: 'Updated Phase',
        order: 10,
        is_initial: false,
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockPhase,
      })

      const result = await updatePhase('p1', { name: 'Updated Phase' })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/phases/p1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ name: 'Updated Phase' }),
        })
      )
      expect(result).toEqual(mockPhase)
    })

    it('deletes a phase successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      })

      const result = await deletePhase('p1')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/phases/p1',
        expect.objectContaining({
          method: 'DELETE',
        })
      )
      expect(result).toBeNull()
    })

    it('reorders phases successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      })

      const result = await reorderPhases({
        phases: [
          { id: 'p1', order: 0 },
          { id: 'p2', order: 1 },
        ],
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/phases/reorder',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({
            phases: [
              { id: 'p1', order: 0 },
              { id: 'p2', order: 1 },
            ],
          }),
        })
      )
      expect(result).toBeNull()
    })

    it('throws error when phase not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ detail: 'Phase not found' }),
      })

      await expect(updatePhase('invalid', { name: 'Test' })).rejects.toThrow(
        'Phase not found'
      )
    })
  })

  describe('Candidate endpoints', () => {
    it('creates a candidate successfully', async () => {
      const mockCandidate: Candidate = {
        id: 'c1',
        name: 'John Doe',
        description: 'Developer',
        phase_id: 'p1',
        order: 0,
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockCandidate,
      })

      const result = await createCandidate({
        name: 'John Doe',
        description: 'Developer',
        phase_id: 'p1',
      })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/candidates',
        expect.objectContaining({
          method: 'POST',
        })
      )
      expect(result).toEqual(mockCandidate)
    })

    it('updates a candidate successfully', async () => {
      const mockCandidate: Candidate = {
        id: 'c1',
        name: 'Updated Name',
        description: 'Developer',
        phase_id: 'p1',
        order: 0,
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockCandidate,
      })

      const result = await updateCandidate('c1', { name: 'Updated Name' })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/candidates/c1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ name: 'Updated Name' }),
        })
      )
      expect(result).toEqual(mockCandidate)
    })

    it('deletes a candidate successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      })

      const result = await deleteCandidate('c1')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/candidates/c1',
        expect.objectContaining({
          method: 'DELETE',
        })
      )
      expect(result).toBeNull()
    })

    it('throws error when candidate not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ detail: 'Candidate not found' }),
      })

      await expect(updateCandidate('invalid', { name: 'Test' })).rejects.toThrow(
        'Candidate not found'
      )
    })

    it('throws error when validation fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: async () => ({ detail: 'Validation error' }),
      })

      await expect(
        createCandidate({ name: '', description: '', phase_id: 'p1' })
      ).rejects.toThrow('Validation error')
    })
  })
})

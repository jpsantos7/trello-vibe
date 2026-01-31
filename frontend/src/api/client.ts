/**
 * Typed API client for the recruitment Kanban backend.
 */
import type {
  BoardData,
  Candidate,
  CandidateCreate,
  CandidateUpdate,
  Phase,
  PhaseCreate,
  PhaseUpdate,
  PhaseReorderRequest,
  UserCreate,
  UserLogin,
  Token,
  User,
} from '../types';

const API_BASE_URL = '/api';

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

// Token storage
const TOKEN_KEY = 'auth_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  // Add auth token if available
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));

    // Handle 401 Unauthorized
    if (response.status === 401) {
      clearAuthToken();
      // Dispatch custom event to notify auth context
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    throw new APIError(response.status, error.detail || 'Request failed');
  }

  // 204 No Content responses have no body
  if (response.status === 204) {
    return null as T;
  }

  return response.json();
}

// Board
export async function getBoard(): Promise<BoardData> {
  return request<BoardData>('/board');
}

// Phases
export async function createPhase(phase: PhaseCreate): Promise<Phase> {
  return request<Phase>('/phases', {
    method: 'POST',
    body: JSON.stringify(phase),
  });
}

export async function updatePhase(
  id: string,
  update: PhaseUpdate
): Promise<Phase> {
  return request<Phase>(`/phases/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(update),
  });
}

export async function deletePhase(id: string): Promise<void> {
  return request<void>(`/phases/${id}`, {
    method: 'DELETE',
  });
}

export async function reorderPhases(
  data: PhaseReorderRequest
): Promise<void> {
  return request<void>('/phases/reorder', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// Candidates
export async function createCandidate(
  candidate: CandidateCreate
): Promise<Candidate> {
  return request<Candidate>('/candidates', {
    method: 'POST',
    body: JSON.stringify(candidate),
  });
}

export async function updateCandidate(
  id: string,
  update: CandidateUpdate
): Promise<Candidate> {
  return request<Candidate>(`/candidates/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(update),
  });
}

export async function deleteCandidate(id: string): Promise<void> {
  return request<void>(`/candidates/${id}`, {
    method: 'DELETE',
  });
}

// Authentication
export async function register(userData: UserCreate): Promise<Token> {
  return request<Token>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export async function login(credentials: UserLogin): Promise<Token> {
  return request<Token>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function getCurrentUser(): Promise<User> {
  return request<User>('/auth/me');
}

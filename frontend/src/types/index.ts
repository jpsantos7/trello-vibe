/**
 * Type definitions for the recruitment Kanban app.
 */

export type PhaseColor = 'default' | 'success' | 'failed' | 'info';

export interface Phase {
  id: string;
  name: string;
  order: number;
  is_initial: boolean;
  color: PhaseColor;
}

export interface Candidate {
  id: string;
  name: string;
  description: string;
  phase_id: string;
  order: number;
}

export interface BoardData {
  phases: Phase[];
  candidates: Candidate[];
}

export interface PhaseCreate {
  name: string;
  order: number;
  is_initial?: boolean;
  color?: PhaseColor;
}

export interface PhaseUpdate {
  name?: string;
  order?: number;
  is_initial?: boolean;
  color?: PhaseColor;
}

export interface CandidateCreate {
  name: string;
  description?: string;
  phase_id: string;
}

export interface CandidateUpdate {
  name?: string;
  description?: string;
  phase_id?: string;
  order?: number;
}

export interface PhaseReorderItem {
  id: string;
  order: number;
}

export interface PhaseReorderRequest {
  phases: PhaseReorderItem[];
}

// Authentication types
export interface UserCreate {
  username: string;
  email: string;
  password: string;
}

export interface UserLogin {
  username: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

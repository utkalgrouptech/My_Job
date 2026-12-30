/** Experts, tasks and points: types, labels and a small data-loading hook. */
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { api } from './api';
import type { Role, User } from './store';

export const COST = 25;

export const TASK_KINDS = ['interview', 'mock', 'training', 'resume'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];
export const KIND_LABEL: Record<TaskKind, string> = {
  interview: 'Candidate interview',
  mock: 'Mock interview',
  training: 'Training',
  resume: 'Resume writing',
};

export type TaskStatus = 'review' | 'open' | 'assigned' | 'delivered' | 'done' | 'rejected' | 'cancelled';

export interface PersonCard {
  id: string;
  role: Role;
  name: string;
  avatar?: string;
  headline?: string;
  location?: string;
  rating?: number;
  ratings?: number;
  email?: string;
  phone?: string;
}

export interface Bid {
  interviewerId: string;
  amount: number;
  note: string;
  slot: number;
  at: number;
  interviewer: PersonCard | null;
}

export interface Task {
  id: string;
  ownerId: string;
  interviewerId: string;
  invitedId: string;
  kind: TaskKind;
  title: string;
  details: string;
  budget: number;
  status: TaskStatus;
  price: number;
  /** The interviewer's share of the price. */
  earning: number;
  scheduledAt: number;
  meetingLink: string;
  feedback: { rating: number; summary: string; recordingUrl: string };
  ownerRating: number;
  payoutAt: number;
  paid: boolean;
  bids: Bid[];
  bidCount: number;
  owner: PersonCard | null;
  interviewer: PersonCard | null;
  createdAt: number;
}

/** A directory profile. `email` and `phone` are present only once unlocked. */
export type Person = Partial<User> & { id: string; role: Role; name: string; unlocked: boolean; rating: number; ratings: number };

export type Student = Pick<User, 'id' | 'name' | 'email' | 'phone' | 'avatar' | 'headline' | 'location' | 'skills'> & {
  applied: number;
  interviews: number;
  offers: number;
  rating: number;
  ratings: number;
};

/**
 * GETs `path` whenever the screen comes into focus (and when the path changes).
 * `set` lets an action show the server's answer without another round trip.
 */
export function useResource<T>(path: string) {
  const [state, setState] = useState<{ path: string; data: T | null; error: string }>({ path, data: null, error: '' });
  const current = useRef(path);

  const reload = useCallback(async () => {
    current.current = path;
    try {
      const data = await api<T>(path);
      if (current.current === path) setState({ path, data, error: '' });
    } catch (e) {
      if (current.current !== path) return;
      const error = e instanceof Error ? e.message : 'Something went wrong.';
      setState((s) => ({ path, data: s.path === path ? s.data : null, error }));
    }
  }, [path]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const fresh = state.path === path;
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : '',
    loading: !fresh || (!state.data && !state.error),
    reload,
    set: (data: T) => setState({ path, data, error: '' }),
  };
}

export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function fmtWhen(ts: number) {
  if (!ts) return 'Time to be agreed';
  const d = new Date(ts);
  const day = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}

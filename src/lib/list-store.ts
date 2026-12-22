'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MediaType } from './anilist-client';

// Personal list (AniList's "My List"), saved in this browser.
// No account system yet, so everything lives in localStorage.

export const LIST_STATUSES = ['CURRENT', 'PLANNING', 'COMPLETED', 'PAUSED', 'DROPPED', 'REPEATING'] as const;
export type ListStatus = (typeof LIST_STATUSES)[number];

export function statusLabel(s: ListStatus, type: MediaType) {
  const watch = type === 'MANGA' ? 'Reading' : 'Watching';
  const re = type === 'MANGA' ? 'Rereading' : 'Rewatching';
  return { CURRENT: watch, PLANNING: 'Planning', COMPLETED: 'Completed', PAUSED: 'Paused', DROPPED: 'Dropped', REPEATING: re }[s];
}

export interface ListMedia {
  id: number;
  type: MediaType;
  title: string;
  cover: string;
  color: string | null;
  format: string | null;
  /** Episodes (anime) or chapters (manga); null when unknown/ongoing */
  total: number | null;
  genres: string[];
  /** Duration per episode in minutes, for "time watched" stats */
  duration?: number | null;
}

export interface ListEntry extends ListMedia {
  status: ListStatus;
  progress: number;
  /** 0 = unscored, otherwise 1–10 (one decimal) */
  score: number;
  notes: string;
  addedAt: number;
  updatedAt: number;
}

interface ListState {
  entries: Record<string, ListEntry>;
  favourites: Record<string, ListMedia>;
  upsert: (media: ListMedia, patch: Partial<Pick<ListEntry, 'status' | 'progress' | 'score' | 'notes'>>) => void;
  remove: (key: string) => void;
  toggleFavourite: (media: ListMedia) => void;
  importData: (data: { entries?: Record<string, ListEntry>; favourites?: Record<string, ListMedia> }) => void;
}

export const listKey = (m: { type: MediaType; id: number }) => `${m.type}:${m.id}`;

export const useListStore = create<ListState>()(
  persist(
    (set) => ({
      entries: {},
      favourites: {},
      upsert: (media, patch) =>
        set((state) => {
          const key = listKey(media);
          const prev = state.entries[key];
          const now = Date.now();
          let next: ListEntry = {
            ...(prev ?? { status: 'PLANNING', progress: 0, score: 0, notes: '', addedAt: now }),
            ...media,
            ...patch,
            updatedAt: now,
          };
          // Keep progress inside bounds and auto-complete on the last episode
          const max = next.total ?? Infinity;
          next = { ...next, progress: Math.max(0, Math.min(next.progress, max)) };
          if (patch.progress !== undefined && next.total && next.progress >= next.total && next.status === 'CURRENT') {
            next.status = 'COMPLETED';
          }
          if (patch.status === 'COMPLETED' && next.total) next.progress = next.total;
          if (patch.progress !== undefined && next.progress > 0 && next.status === 'PLANNING') next.status = 'CURRENT';
          return { entries: { ...state.entries, [key]: next } };
        }),
      remove: (key) =>
        set((state) => {
          const entries = { ...state.entries };
          delete entries[key];
          return { entries };
        }),
      toggleFavourite: (media) =>
        set((state) => {
          const key = listKey(media);
          const favourites = { ...state.favourites };
          if (favourites[key]) delete favourites[key];
          else favourites[key] = media;
          return { favourites };
        }),
      importData: (data) =>
        set((state) => ({
          entries: { ...state.entries, ...(data.entries ?? {}) },
          favourites: { ...state.favourites, ...(data.favourites ?? {}) },
        })),
    }),
    {
      name: 'anideen-list',
      version: 1,
      // Rehydrated by <ListHydrator/> after mount, so server and first client
      // render match (no hydration mismatch).
      skipHydration: true,
    },
  ),
);

/** Mount once (root layout) to load the saved list after hydration. */
export function ListHydrator() {
  useEffect(() => {
    useListStore.persist.rehydrate();
  }, []);
  return null;
}

/** True once the saved list has been loaded — render list-dependent UI only then. */
export function useListReady() {
  return useSyncExternalStore(
    (onChange) => useListStore.persist.onFinishHydration(onChange),
    () => useListStore.persist.hasHydrated(),
    () => false,
  );
}

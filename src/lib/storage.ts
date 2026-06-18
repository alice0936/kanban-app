import type { BoardState, StoredBoard } from '@/types/board';

const STORAGE_KEY = 'kanban-board-v1';

export function loadBoard(): BoardState {
  if (typeof window === 'undefined') return { cards: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cards: [] };
    const parsed: StoredBoard = JSON.parse(raw);
    if (parsed.version !== 1 || !Array.isArray(parsed.cards)) return { cards: [] };
    return { cards: parsed.cards };
  } catch {
    return { cards: [] };
  }
}

export function saveBoard(state: BoardState): void {
  if (typeof window === 'undefined') return;
  const stored: StoredBoard = { version: 1, cards: state.cards };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export function clearBoard(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

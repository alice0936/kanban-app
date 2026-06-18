'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Card, ColumnId } from '@/types/board';
import { loadBoard, saveBoard } from '@/lib/storage';
import { generateId, sanitizeText, validateTitle, reorder } from '@/lib/utils';

export interface UseBoardReturn {
  cards: Card[];
  getColumnCards: (columnId: ColumnId) => Card[];
  addCard: (columnId: ColumnId, title: string, description?: string) => string | null;
  updateCard: (id: string, patch: Partial<Pick<Card, 'title' | 'description'>>) => string | null;
  deleteCard: (id: string) => void;
  moveCard: (cardId: string, toColumnId: ColumnId, toIndex: number) => void;
  reorderCard: (columnId: ColumnId, fromIndex: number, toIndex: number) => void;
}

export function useBoard(): UseBoardReturn {
  const [cards, setCards] = useState<Card[]>([]);

  // 클라이언트 마운트 시 localStorage에서 복원
  useEffect(() => {
    const { cards: stored } = loadBoard();
    setCards(stored);
  }, []);

  // 카드 변경 시마다 자동 저장
  useEffect(() => {
    saveBoard({ cards });
  }, [cards]);

  const getColumnCards = useCallback(
    (columnId: ColumnId) =>
      cards.filter((c) => c.columnId === columnId).sort((a, b) => a.order - b.order),
    [cards]
  );

  const addCard = useCallback(
    (columnId: ColumnId, title: string, description?: string): string | null => {
      const error = validateTitle(title);
      if (error) return error;

      const columnCards = cards.filter((c) => c.columnId === columnId);
      const now = new Date().toISOString();
      const newCard: Card = {
        id: generateId(),
        title: sanitizeText(title),
        description: description ? sanitizeText(description) : undefined,
        columnId,
        order: columnCards.length,
        createdAt: now,
        updatedAt: now,
      };
      setCards((prev) => [...prev, newCard]);
      return null;
    },
    [cards]
  );

  const updateCard = useCallback(
    (id: string, patch: Partial<Pick<Card, 'title' | 'description'>>): string | null => {
      if (patch.title !== undefined) {
        const error = validateTitle(patch.title);
        if (error) return error;
      }
      setCards((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...(patch.title !== undefined ? { title: sanitizeText(patch.title) } : {}),
                ...(patch.description !== undefined
                  ? { description: patch.description ? sanitizeText(patch.description) : undefined }
                  : {}),
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
      return null;
    },
    []
  );

  const deleteCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const moveCard = useCallback(
    (cardId: string, toColumnId: ColumnId, toIndex: number) => {
      setCards((prev) => {
        const card = prev.find((c) => c.id === cardId);
        if (!card) return prev;

        // 원래 컬럼 카드들의 order 재정렬
        const withoutMoved = prev
          .filter((c) => c.id !== cardId)
          .map((c) => {
            if (c.columnId === card.columnId && c.order > card.order) {
              return { ...c, order: c.order - 1 };
            }
            return c;
          });

        // 대상 컬럼 카드들 toIndex 이후 order +1
        const targetCards = withoutMoved.filter((c) => c.columnId === toColumnId);
        const maxOrder = targetCards.length;
        const insertAt = Math.min(toIndex, maxOrder);

        const adjusted = withoutMoved.map((c) => {
          if (c.columnId === toColumnId && c.order >= insertAt) {
            return { ...c, order: c.order + 1 };
          }
          return c;
        });

        const movedCard: Card = {
          ...card,
          columnId: toColumnId,
          order: insertAt,
          updatedAt: new Date().toISOString(),
        };

        return [...adjusted, movedCard];
      });
    },
    []
  );

  const reorderCard = useCallback(
    (columnId: ColumnId, fromIndex: number, toIndex: number) => {
      setCards((prev) => {
        const columnCards = prev
          .filter((c) => c.columnId === columnId)
          .sort((a, b) => a.order - b.order);

        const reordered = reorder(columnCards, fromIndex, toIndex).map((c, idx) => ({
          ...c,
          order: idx,
          updatedAt: new Date().toISOString(),
        }));

        const others = prev.filter((c) => c.columnId !== columnId);
        return [...others, ...reordered];
      });
    },
    []
  );

  return { cards, getColumnCards, addCard, updateCard, deleteCard, moveCard, reorderCard };
}

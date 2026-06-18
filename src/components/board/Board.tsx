'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Column } from './Column';
import { CardItem } from '@/components/card/Card';
import { CardEditModal } from '@/components/card/CardEditModal';
import { DeleteConfirmDialog } from '@/components/card/DeleteConfirmDialog';
import { useBoard } from '@/hooks/useBoard';
import { useToast } from '@/components/ui/Toast';
import { COLUMNS } from '@/types/board';
import type { Card, ColumnId } from '@/types/board';

export default function Board() {
  const { cards, getColumnCards, addCard, updateCard, deleteCard, moveCard, reorderCard } = useBoard();
  const { showToast } = useToast();

  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // 카드 추가
  const handleAddCard = useCallback(
    (columnId: ColumnId) => (title: string, description?: string) => {
      const error = addCard(columnId, title, description);
      if (!error) showToast('카드가 추가되었습니다.');
      return error;
    },
    [addCard, showToast]
  );

  // 카드 편집 저장
  const handleEditSave = useCallback(
    (id: string, title: string, description?: string) => {
      const error = updateCard(id, { title, description });
      if (!error) {
        showToast('카드가 수정되었습니다.');
        setEditingCard(null);
      }
      return error;
    },
    [updateCard, showToast]
  );

  // 카드 삭제
  const handleDeleteConfirm = useCallback(() => {
    if (!deletingCardId) return;
    deleteCard(deletingCardId);
    showToast('카드가 삭제되었습니다.', 'info');
    setDeletingCardId(null);
  }, [deletingCardId, deleteCard, showToast]);

  // DnD 이벤트
  const handleDragStart = useCallback(
    ({ active }: DragStartEvent) => {
      const card = cards.find((c) => c.id === active.id);
      setActiveCard(card ?? null);
    },
    [cards]
  );

  const handleDragOver = useCallback(
    ({ active, over }: DragOverEvent) => {
      if (!over || active.id === over.id) return;

      const activeCard = cards.find((c) => c.id === active.id);
      if (!activeCard) return;

      // over가 컬럼이면 → 해당 컬럼으로 즉시 이동 (시각적 미리보기)
      const overIsColumn = COLUMNS.some((col) => col.id === over.id);
      if (overIsColumn && activeCard.columnId !== (over.id as ColumnId)) {
        const toColumnCards = getColumnCards(over.id as ColumnId);
        moveCard(activeCard.id, over.id as ColumnId, toColumnCards.length);
      }
    },
    [cards, getColumnCards, moveCard]
  );

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      setActiveCard(null);
      if (!over || active.id === over.id) return;

      const dragged = cards.find((c) => c.id === active.id);
      if (!dragged) return;

      const overIsColumn = COLUMNS.some((col) => col.id === over.id);

      if (overIsColumn) {
        // 컬럼 영역에 드롭 — 이미 handleDragOver에서 처리됨
        return;
      }

      // 카드 위에 드롭 — 같은 컬럼 내 순서 변경 또는 다른 컬럼 이동
      const overCard = cards.find((c) => c.id === over.id);
      if (!overCard) return;

      if (dragged.columnId === overCard.columnId) {
        // 같은 컬럼 내 순서 재정렬
        const columnCards = getColumnCards(dragged.columnId);
        const fromIndex = columnCards.findIndex((c) => c.id === dragged.id);
        const toIndex = columnCards.findIndex((c) => c.id === overCard.id);
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
          reorderCard(dragged.columnId, fromIndex, toIndex);
        }
      } else {
        // 다른 컬럼의 카드 위에 드롭 → 해당 위치에 삽입
        moveCard(dragged.id, overCard.columnId, overCard.order);
      }
    },
    [cards, getColumnCards, moveCard, reorderCard]
  );

  const deletingCard = deletingCardId ? cards.find((c) => c.id === deletingCardId) : null;

  return (
    <>
      {/* 스크린 리더용 상태 변경 알림 영역 */}
      <div aria-live="assertive" aria-atomic="true" className="sr-only" id="dnd-announcer" />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => {
              const card = cards.find((c) => c.id === active.id);
              return card ? `${card.title} 카드를 드래그하고 있습니다.` : '';
            },
            onDragOver: ({ active, over }) => {
              if (!over) return '';
              const card = cards.find((c) => c.id === active.id);
              const colTitle = COLUMNS.find((col) => col.id === over.id)?.title;
              return card && colTitle ? `${card.title}을(를) ${colTitle} 컬럼으로 이동 중입니다.` : '';
            },
            onDragEnd: ({ active, over }) => {
              if (!over) return '드래그가 취소되었습니다.';
              const card = cards.find((c) => c.id === active.id);
              const colTitle = COLUMNS.find((col) => col.id === over.id)?.title;
              return card ? `${card.title}이(가) ${colTitle ?? '해당 위치'}로 이동되었습니다.` : '';
            },
            onDragCancel: () => '드래그가 취소되었습니다.',
          },
        }}
      >
        {/* 반응형 보드 레이아웃: 모바일 세로 스크롤 / 데스크톱 수평 배치 */}
        <div
          className="flex flex-col gap-4 md:flex-row md:items-start md:overflow-x-auto md:pb-4"
          role="region"
          aria-label="칸반보드"
        >
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              title={col.title}
              cards={getColumnCards(col.id)}
              onAddCard={handleAddCard(col.id)}
              onEditCard={setEditingCard}
              onDeleteCard={setDeletingCardId}
            />
          ))}
        </div>

        {/* 드래그 오버레이 — 드래그 중 카드 시각적 표시 */}
        <DragOverlay dropAnimation={{ duration: 200, easing: 'ease' }}>
          {activeCard ? <CardItem card={activeCard} onEdit={() => {}} onDelete={() => {}} isOverlay /> : null}
        </DragOverlay>
      </DndContext>

      {/* 카드 편집 모달 */}
      {editingCard && (
        <CardEditModal
          card={editingCard}
          onSave={handleEditSave}
          onClose={() => setEditingCard(null)}
        />
      )}

      {/* 삭제 확인 다이얼로그 */}
      {deletingCard && (
        <DeleteConfirmDialog
          cardTitle={deletingCard.title}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingCardId(null)}
        />
      )}
    </>
  );
}

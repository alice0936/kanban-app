'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ColumnHeader } from './ColumnHeader';
import { AddCardForm } from './AddCardForm';
import { CardItem } from '@/components/card/Card';
import type { Card, ColumnId } from '@/types/board';
import { clsx } from '@/lib/utils';

interface ColumnProps {
  id: ColumnId;
  title: string;
  cards: Card[];
  onAddCard: (title: string, description?: string) => string | null;
  onEditCard: (card: Card) => void;
  onDeleteCard: (id: string) => void;
  isDraggingOver?: boolean;
}

export function Column({ id, title, cards, onAddCard, onEditCard, onDeleteCard }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const sortableIds = cards.map((c) => c.id);

  return (
    <div className="flex flex-col w-full min-w-[280px] max-w-sm rounded-xl bg-slate-200 overflow-hidden">
      <ColumnHeader columnId={id} title={title} count={cards.length} />

      <div
        ref={setNodeRef}
        className={clsx(
          'flex flex-col flex-1 gap-2 p-2 min-h-[120px] transition-colors rounded-b-xl',
          isOver && 'bg-blue-50 ring-2 ring-inset ring-blue-300'
        )}
        aria-label={`${title} 컬럼`}
        role="list"
      >
        <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-4 select-none" aria-hidden="true">
            카드를 여기에 드롭하세요
          </p>
        )}
      </div>

      <div className="p-2 border-t border-slate-300">
        <AddCardForm onAdd={onAddCard} />
      </div>
    </div>
  );
}

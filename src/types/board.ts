export type ColumnId = 'todo' | 'in-progress' | 'done';

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'todo', title: '할 일' },
  { id: 'in-progress', title: '진행 중' },
  { id: 'done', title: '완료' },
];

export interface Card {
  id: string;
  title: string;
  description?: string;
  columnId: ColumnId;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface BoardState {
  cards: Card[];
}

export interface StoredBoard {
  version: 1;
  cards: Card[];
}

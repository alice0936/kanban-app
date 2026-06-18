import { loadBoard, saveBoard, clearBoard } from '@/lib/storage';
import type { BoardState } from '@/types/board';

const mockCards: BoardState['cards'] = [
  {
    id: 'card-1',
    title: '테스트 카드',
    columnId: 'todo',
    order: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('저장된 데이터가 없을 때 빈 보드를 반환한다', () => {
    const board = loadBoard();
    expect(board.cards).toEqual([]);
  });

  it('saveBoard 후 loadBoard로 동일한 데이터를 복원한다', () => {
    saveBoard({ cards: mockCards });
    const loaded = loadBoard();
    expect(loaded.cards).toEqual(mockCards);
  });

  it('손상된 JSON은 빈 보드로 폴백한다', () => {
    localStorage.setItem('kanban-board-v1', '{ invalid json }');
    const board = loadBoard();
    expect(board.cards).toEqual([]);
  });

  it('버전이 다른 데이터는 빈 보드로 폴백한다', () => {
    localStorage.setItem('kanban-board-v1', JSON.stringify({ version: 2, cards: mockCards }));
    const board = loadBoard();
    expect(board.cards).toEqual([]);
  });

  it('clearBoard 후 loadBoard는 빈 보드를 반환한다', () => {
    saveBoard({ cards: mockCards });
    clearBoard();
    const board = loadBoard();
    expect(board.cards).toEqual([]);
  });
});

# Plan: Kanban Board Web Service

## Original Tech Stack Request
frontend는 Next.js, dnd-kit, Tailwind CSS를 사용하고 안정적인 버전을 선택한다. 상태 관리는 localStorage를 활용한다. backend와 배포는 이번 작업에서 구현하지 않는다

## Technology Stack

| 분류 | 기술 | 버전 | 선택 이유 |
|------|------|------|-----------|
| 프레임워크 | Next.js | 16.2.9 | npm latest(stable) 태그 기준; App Router로 RSC/Client 경계 명확 분리 |
| UI 라이브러리 | React | 19.x (Next 내장) | Next.js 16과 번들 |
| 언어 | TypeScript | 6.0.3 | 타입 안정성, 최신 안정 버전 |
| 스타일링 | Tailwind CSS | 4.3.1 | CSS-native 방식, 별도 config 파일 불필요 |
| DnD | @dnd-kit/core | 6.3.1 | 접근성(ARIA) 내장, 터치 지원, React 최적화 |
| DnD 정렬 | @dnd-kit/sortable | 10.0.0 | 컬럼 내 순서 재정렬을 위한 SortableContext |
| DnD 유틸 | @dnd-kit/utilities | 3.2.2 | CSS transform 애니메이션 헬퍼 |
| ID 생성 | uuid | 14.0.0 | 카드 고유 ID 생성 |
| 테스트 | Jest + React Testing Library | latest | 컴포넌트·훅 단위 테스트 |

## Architecture Overview

```
┌────────────────────────────────────────────────────┐
│  Next.js App (app/page.tsx)  — Client Component    │
│                                                    │
│  ┌──────────────────────────────────────────────┐  │
│  │  Board  (DndContext + onDragEnd 처리)        │  │
│  │  ┌──────────┐ ┌────────────┐ ┌───────────┐  │  │
│  │  │  Column  │ │   Column   │ │  Column   │  │  │
│  │  │  할 일   │ │  진행 중   │ │   완료    │  │  │
│  │  │          │ │            │ │           │  │  │
│  │  │ SortableContext         │ │           │  │  │
│  │  │  [Card]  │ │   [Card]   │ │  [Card]   │  │  │
│  │  │  [Card]  │ │            │ │           │  │  │
│  │  │ [+추가]  │ │  [+추가]   │ │  [+추가]  │  │  │
│  │  └──────────┘ └────────────┘ └───────────┘  │  │
│  └──────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────┘
              ↕  useBoard() hook
┌────────────────────────────────────────────────────┐
│  BoardState { cards: Card[] }                      │
│  CRUD 액션: addCard / updateCard / deleteCard /    │
│             moveCard / reorderCard                 │
│              ↕  useEffect (자동 동기화)            │
│  LocalStorage  key: "kanban-board-v1"              │
└────────────────────────────────────────────────────┘
```

**핵심 설계 결정**
- 카드를 flat 배열로 저장하고 `columnId` + `order`로 컬럼/순서를 표현 → 컬럼 간 이동 시 단순 필드 업데이트만 필요
- `DndContext`는 `Board`에서 한 번만 선언, 각 `Column`은 `SortableContext`를 가짐
- `onDragEnd`에서 `active.data` / `over.data`의 `sortable` 정보로 컬럼 간·컬럼 내 이동을 구분
- `"use client"` 지시문은 `Board` 이하에만 적용 — `layout.tsx`와 메타데이터는 서버 컴포넌트 유지

## Data Models

```typescript
// types/board.ts

export type ColumnId = 'todo' | 'in-progress' | 'done';

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'todo',        title: '할 일' },
  { id: 'in-progress', title: '진행 중' },
  { id: 'done',        title: '완료' },
];

export interface Card {
  id: string;          // uuid v4
  title: string;       // 필수, 최대 200자
  description?: string;
  columnId: ColumnId;
  order: number;       // 컬럼 내 정렬 인덱스 (0부터 시작)
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}

export interface BoardState {
  cards: Card[];
}

// LocalStorage 저장 스키마 (버전 관리로 향후 마이그레이션 대비)
export interface StoredBoard {
  version: 1;
  cards: Card[];
}
```

## API Design

백엔드 없음 — 해당 없음.  
데이터 접근은 `lib/storage.ts`의 함수로 추상화한다.

```typescript
// lib/storage.ts
loadBoard(): BoardState        // localStorage → BoardState (없으면 빈 보드)
saveBoard(state: BoardState)   // BoardState → localStorage
clearBoard()                   // 보드 초기화
```

## Component Structure

```
src/
├── app/
│   ├── layout.tsx              # 루트 레이아웃 (서버 컴포넌트, 메타데이터)
│   ├── page.tsx                # 보드 메인 페이지 (서버 컴포넌트 껍데기)
│   └── globals.css             # @import "tailwindcss" (v4 방식)
│
├── components/
│   ├── board/
│   │   ├── Board.tsx           # DndContext, onDragEnd 처리 (use client)
│   │   ├── Column.tsx          # SortableContext, 드롭 존 (useDroppable)
│   │   ├── ColumnHeader.tsx    # 컬럼명 + 카드 수 Badge
│   │   └── AddCardForm.tsx     # 인라인 카드 추가 폼 (토글)
│   ├── card/
│   │   ├── Card.tsx            # useSortable 드래그 카드
│   │   ├── CardEditModal.tsx   # 편집 모달 (제목 + 설명)
│   │   └── DeleteConfirmDialog.tsx  # 삭제 확인 dialog
│   └── ui/
│       ├── Badge.tsx           # 카드 수 표시 뱃지
│       ├── Button.tsx          # 공통 버튼
│       ├── Input.tsx           # 공통 입력 필드
│       ├── Textarea.tsx        # 공통 텍스트 에어리어
│       └── Toast.tsx           # 액션 완료 알림
│
├── hooks/
│   ├── useBoard.ts             # 보드 상태 관리 + localStorage 동기화
│   └── useLocalStorage.ts      # localStorage 제네릭 훅
│
├── lib/
│   ├── storage.ts              # 보드 저장/불러오기 유틸
│   └── utils.ts                # generateId, sanitizeText, reorder 헬퍼
│
└── types/
    └── board.ts                # Card, Column, BoardState, StoredBoard
```

**컴포넌트 책임 분리**
| 컴포넌트 | 책임 |
|----------|------|
| `Board` | DnD 컨텍스트 제공, dragEnd 이벤트로 카드 이동 처리 |
| `Column` | 드롭 영역 선언, 해당 컬럼 카드 목록 렌더링 |
| `Card` | 드래그 핸들 제공, 편집/삭제 버튼 노출 |
| `useBoard` | 카드 CRUD + 이동 로직, localStorage 자동 저장 |

## State Management

**useBoard hook 인터페이스**

```typescript
interface UseBoardReturn {
  cards: Card[];
  getColumnCards: (columnId: ColumnId) => Card[];
  addCard: (columnId: ColumnId, title: string, description?: string) => void;
  updateCard: (id: string, patch: Partial<Pick<Card, 'title' | 'description'>>) => void;
  deleteCard: (id: string) => void;
  moveCard: (cardId: string, toColumnId: ColumnId, toIndex: number) => void;
}
```

**데이터 흐름**

```
사용자 액션
    ↓
useBoard 액션 함수 (addCard / moveCard / ...)
    ↓
setState → React 리렌더
    ↓
useEffect [cards] → saveBoard(cards) → localStorage
```

**DnD 이벤트 처리 전략**

`onDragEnd(event)` 에서:
1. `active.id` (드래그 카드 ID) 와 `over.id` (드롭 대상 ID) 확인
2. `over.id`가 `ColumnId`이면 → 컬럼 간 이동 (`moveCard`)
3. `over.id`가 카드 ID이면 → 같은 컬럼 내 순서 변경 또는 다른 컬럼의 카드 위에 드롭 → `over.data.sortable.containerId`로 컬럼 구분

## Security Considerations

- **XSS 방지**: React의 JSX는 기본적으로 HTML 이스케이프 처리. `dangerouslySetInnerHTML` 미사용.
- **입력 검증**: `addCard` / `updateCard` 호출 전 제목 길이(1~200자) 검증, 공백 trim.
- **LocalStorage**: 카드 제목·설명 외 민감정보 미저장. 저장 전 `JSON.stringify` 직렬화.
- **CSRF**: 백엔드 없으므로 해당 없음. 백엔드 연동 시 별도 적용.

## Testing Strategy

- **Unit Tests** (Jest + React Testing Library)
  - `useBoard` hook: addCard / updateCard / deleteCard / moveCard 각 케이스
  - `lib/storage.ts`: loadBoard (정상/손상 데이터), saveBoard
  - `lib/utils.ts`: generateId, sanitizeText, reorder
  - 입력 유효성: 빈 제목, 200자 초과

- **Integration Tests** (React Testing Library)
  - 카드 생성 플로우: 버튼 클릭 → 폼 노출 → 입력 → 저장 → 카드 렌더링 확인
  - 카드 편집 플로우: 클릭 → 모달 → 수정 → 저장 → 변경 반영 확인
  - 카드 삭제 플로우: 삭제 버튼 → 확인 dialog → 삭제 확인

- **E2E Tests** (Playwright — 배포 범위 외이므로 선택적)
  - DnD 이동 시나리오
  - LocalStorage 영속성 확인 (새로고침 후 상태 복원)

## Deployment Plan

백엔드와 배포는 이번 작업 범위 외.

로컬 개발 실행:
```bash
npm run dev    # http://localhost:3000
npm run build  # 프로덕션 빌드 검증용
npm run lint   # ESLint 검사
```

환경 변수: 현재 없음 (LocalStorage 전용).  
향후 백엔드 연동 시 `.env.local`에 `NEXT_PUBLIC_API_URL` 추가 예정.

## Dependencies

| 패키지 | 버전 | 용도 |
|--------|------|------|
| next | 16.2.9 | 프레임워크 (App Router) |
| react | 19.x | UI 라이브러리 (Next 내장) |
| react-dom | 19.x | DOM 렌더링 (Next 내장) |
| typescript | 6.0.3 | 타입 시스템 |
| tailwindcss | 4.3.1 | 유틸리티 퍼스트 스타일링 |
| @dnd-kit/core | 6.3.1 | DnD 코어 (DndContext, useDraggable, useDroppable) |
| @dnd-kit/sortable | 10.0.0 | 순서 재정렬 (SortableContext, useSortable) |
| @dnd-kit/utilities | 3.2.2 | CSS Transform 애니메이션 헬퍼 |
| uuid | 14.0.0 | 카드 고유 ID (v4 UUID) |
| **devDependencies** | | |
| @types/uuid | latest | UUID 타입 정의 |
| jest | latest | 테스트 러너 |
| @testing-library/react | latest | 컴포넌트 테스트 |
| @testing-library/jest-dom | latest | DOM 매처 확장 |
| eslint-config-next | 내장 | Next.js ESLint 규칙 |

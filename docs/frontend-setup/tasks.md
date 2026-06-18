# Tasks: Kanban Board Web Service

## Summary
- Total Tasks: 31
- Task Groups: 8
- Estimated Complexity: Medium

---

## Group 1: Setup & Configuration
> 복잡도: Low

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-001 | Next.js 16 + TypeScript 6 프로젝트 초기화 (`create-next-app`, App Router, src 디렉토리) | 프로젝트 기반 구조 생성 | Yes |
| T-002 | Tailwind CSS v4 설정 (`globals.css`에 `@import "tailwindcss"`) | v4 방식의 전역 스타일 진입점 구성 | Yes |
| T-003 | 의존성 패키지 설치 (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `uuid`, `@types/uuid`) | DnD 및 ID 생성 라이브러리 준비 | Yes |

---

## Group 2: 타입 정의 & 데이터 레이어
> 복잡도: Low

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-004 | `types/board.ts` 작성 — `Card`, `ColumnId`, `COLUMNS`, `BoardState`, `StoredBoard` 타입 정의 | 전체 도메인 타입의 단일 출처(SSOT) 확립 | Yes |
| T-005 | `lib/utils.ts` 작성 — `generateId`(uuid v4), `sanitizeText`(trim + 길이 검증), `reorder` 헬퍼 | 카드 ID 생성·입력 검증·순서 변경에 재사용할 순수 유틸 함수 제공 | Yes |
| T-006 | `lib/storage.ts` 작성 — `loadBoard`, `saveBoard`, `clearBoard` (LocalStorage 읽기/쓰기, 버전 스키마 포함) | FR-P1·FR-P2 — 데이터 영속성 구현의 핵심 레이어 | Yes |
| T-007 | `hooks/useLocalStorage.ts` 작성 — 제네릭 `useLocalStorage<T>` 훅 | storage.ts를 React 상태와 연결하는 재사용 가능한 브릿지 | Yes |
| T-008 | `hooks/useBoard.ts` 작성 — `addCard`, `updateCard`, `deleteCard`, `moveCard`, `reorderCard` 액션 + `useEffect` 자동 저장 | FR-C1~C4·FR-P1·FR-P2 — 보드 전체 상태 관리의 유일한 진입점 | Yes |

---

## Group 3: UI 공통 컴포넌트
> 복잡도: Low

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-009 | `ui/Button.tsx` 작성 — variant(primary/secondary/danger), disabled, onClick | 카드 추가·저장·취소·삭제 버튼에 일관된 스타일 적용 | Yes |
| T-010 | `ui/Input.tsx` + `ui/Textarea.tsx` 작성 — label, error 메시지, maxLength 표시 | 카드 생성·편집 폼의 입력 필드 재사용 | Yes |
| T-011 | `ui/Badge.tsx` 작성 — 숫자·텍스트 뱃지, 색상 variant | FR-L2 — 컬럼별 카드 수 표시 | Yes |
| T-012 | `ui/Toast.tsx` 작성 — 메시지·타입(success/error/info) 표시, 자동 소멸(3초) | FR-U2 — 카드 조작 완료 시각적 피드백 | Yes |

---

## Group 4: 보드 레이아웃 컴포넌트
> 복잡도: Medium

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-013 | `app/layout.tsx` + `app/page.tsx` 작성 — 메타데이터, 전역 폰트, Board 컴포넌트 마운트 | 페이지 진입점 및 SEO 메타데이터 구성 | Yes |
| T-014 | `board/ColumnHeader.tsx` 작성 — 컬럼명 + Badge(카드 수) 표시 | FR-L1·FR-L2 — 컬럼 헤더 시각화 | Yes |
| T-015 | `board/AddCardForm.tsx` 작성 — 토글 버튼 클릭 시 인라인 폼 노출, 제목 유효성 검사, 저장/취소 | FR-C1 — 각 컬럼에서 카드 생성 UI 제공 | Yes |
| T-016 | `board/Column.tsx` 작성 — `useDroppable`, `SortableContext`, 카드 목록 렌더링, 드롭 시 하이라이트 효과 | FR-L1·FR-D3 — 드롭 가능한 컬럼 영역 구현 | Yes |
| T-017 | `board/Board.tsx` 작성 — `DndContext` 래핑, 3개 컬럼 렌더링, `onDragEnd` 핸들러 연결 기본 구조 | 보드 전체 레이아웃 및 DnD 컨텍스트 진입점 | Yes |

---

## Group 5: 카드 컴포넌트 & CRUD 연결
> 복잡도: Medium

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-018 | `card/Card.tsx` 작성 — `useSortable`, 드래그 핸들, 제목·설명 표시, 편집/삭제 버튼 노출(hover), dragging 시 opacity 변경 | FR-C2·FR-D3 — 드래그 가능한 카드 컴포넌트 | Yes |
| T-019 | `card/CardEditModal.tsx` 작성 — 제목·설명 편집 폼 모달, 저장/취소 | FR-C3 — 카드 편집 UI | Yes |
| T-020 | `card/DeleteConfirmDialog.tsx` 작성 — 삭제 확인 dialog, 확인/취소 버튼 | FR-C4 — 실수 삭제 방지 | Yes |
| T-021 | 카드 CRUD 전체 연결 — `AddCardForm` / `CardEditModal` / `DeleteConfirmDialog` → `useBoard` 액션 바인딩, Toast 알림 트리거 | FR-C1~C4·FR-U2 — 모든 카드 조작이 상태와 연결됨을 검증 | Yes |

---

## Group 6: 드래그 앤 드롭 기능
> 복잡도: High

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-022 | `Board.tsx` `onDragEnd` — 컬럼 간 카드 이동 구현 (`active.id` 카드 → `over` 컬럼 ID 감지 → `moveCard` 호출) | FR-D1 — 드래그로 카드 상태 변경 | Yes |
| T-023 | `Board.tsx` `onDragEnd` — 컬럼 내 순서 재정렬 구현 (`over.data.sortable` 로 동일 컬럼 감지 → `reorderCard` 호출) | FR-D2 — 컬럼 내 우선순위 변경 | Yes |
| T-024 | `DragOverlay` 구현 + 드래그 취소 복귀 처리 (ESC·유효하지 않은 드롭 시 원위치 애니메이션) + 드롭 placeholder 효과 | FR-D3·FR-D4 — 완전한 DnD UX 완성 | Yes |

---

## Group 7: 접근성 · 반응형 · 시각적 피드백
> 복잡도: Medium

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-025 | 반응형 레이아웃 구현 — 모바일(360px+ 세로 스크롤), 태블릿(768px+ 2컬럼 또는 수평 스크롤), 데스크톱(3컬럼 나란히) | FR-U1 — 멀티 디바이스 지원 | Yes |
| T-026 | ARIA 레이블 + 키보드 DnD + 스크린 리더 live region 추가 — dnd-kit의 `KeyboardSensor` 연결, `aria-live="polite"` 상태 변경 알림 | FR-U3 — WCAG 2.1 AA 키보드 접근성 충족 | Yes |
| T-027 | Toast 알림 연동 완성 — 카드 생성·이동·삭제 성공 메시지, 컨텍스트/전역 상태로 Toast 제어 | FR-U2 — 모든 카드 조작에 시각적 피드백 제공 | Yes |

---

## Group 8: 테스트
> 복잡도: Medium

| ID | Task | Purpose | Required |
|----|------|---------|----------|
| T-028 | Jest + React Testing Library 환경 설정 (`jest.config.ts`, `jest.setup.ts`, `tsconfig.test.json`) | 테스트 실행 환경 구성 | Yes |
| T-029 | `hooks/useBoard.ts` 단위 테스트 — `addCard`, `updateCard`, `deleteCard`, `moveCard`, `reorderCard` 각 케이스, 빈 제목 거부, 200자 초과 거부 | 핵심 상태 로직의 정확성 검증 | Yes |
| T-030 | `lib/storage.ts` 단위 테스트 — `loadBoard`(정상/빈/손상 데이터), `saveBoard`(버전 스키마), `clearBoard` | 데이터 영속성 레이어 신뢰성 검증 | Yes |
| T-031 | 카드 CRUD 통합 테스트 (React Testing Library) — 생성 플로우, 편집 플로우, 삭제 플로우 전체 렌더링 레벨 검증 | 컴포넌트 간 연결 정확성 및 회귀 방지 | Yes |

---

## Dependencies
- T-002, T-003 depends on T-001
- T-004, T-005 depend on T-001
- T-006 depends on T-004
- T-007 depends on T-001
- T-008 depends on T-004, T-005, T-006, T-007
- T-009, T-010, T-011, T-012 depend on T-002
- T-013 depends on T-001, T-002
- T-014 depends on T-011
- T-015 depends on T-009, T-010
- T-016 depends on T-003, T-008, T-018
- T-017 depends on T-003, T-008, T-014, T-016
- T-018 depends on T-003, T-008
- T-019 depends on T-009, T-010, T-018
- T-020 depends on T-009, T-018
- T-021 depends on T-008, T-012, T-015, T-019, T-020
- T-022 depends on T-017, T-021
- T-023 depends on T-022
- T-024 depends on T-022, T-023
- T-025 depends on T-017
- T-026 depends on T-017, T-018
- T-027 depends on T-012, T-021
- T-028 depends on T-001
- T-029 depends on T-008, T-028
- T-030 depends on T-006, T-028
- T-031 depends on T-021, T-028

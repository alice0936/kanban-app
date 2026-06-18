# Specification: Kanban Board Web Service

## Original Requirements
kanban-app 칸반보드 웹 서비스를 만들려고 한다. 상태는 할 일, 진행 중, 완료 이렇게 3가지가 있으며, Drag&Drop 방식으로 카드를 옯기고 옮긴 위치에 따라 상태가 변경되어야한다.

## Overview
칸반보드 웹 서비스는 사용자가 작업(카드)을 시각적으로 관리할 수 있는 단일 페이지 애플리케이션이다. "할 일", "진행 중", "완료" 세 개의 고정 컬럼으로 구성되며, 드래그 앤 드롭으로 카드를 이동하면 해당 카드의 상태가 자동으로 변경된다. 초기 버전은 백엔드 없이 로컬 스토리지로 데이터를 유지한다.

## Goals
- 사용자가 작업 카드를 직관적으로 생성, 수정, 삭제할 수 있어야 한다
- 드래그 앤 드롭으로 카드를 이동하면 상태가 즉시 반영되어야 한다 (마우스·터치 모두 60fps)
- 보드 상태는 페이지 새로고침 후에도 유지되어야 한다 (LocalStorage 자동 저장)
- 반응형 UI로 데스크톱 및 모바일 환경 모두 지원해야 한다

## User Stories
- As a user, I want to create a new task card so that I can track what needs to be done.
- As a user, I want to drag a card from "할 일" to "진행 중" so that I can mark it as in progress.
- As a user, I want to drag a card to "완료" so that I can record that the task is finished.
- As a user, I want to reorder cards within the same column so that I can prioritize tasks.
- As a user, I want to edit a card's title and description so that I can update task details.
- As a user, I want to delete a card so that I can remove tasks that are no longer needed.
- As a user, I want to see the card count per column so that I can get an overview of all work.
- As a mobile user, I want touch-based drag and drop so that I can manage the board on my phone.

## Functional Requirements

### 카드 관리 (4) — CRUD 기능

#### FR-C1: 카드 생성
- Description: 각 컬럼에서 새 카드를 추가할 수 있다
- Acceptance Criteria:
  - [ ] 각 컬럼에 "카드 추가" 버튼이 존재한다
  - [ ] 버튼 클릭 시 제목(필수) + 설명(선택) 입력 폼이 노출된다
  - [ ] 빈 제목으로는 카드를 생성할 수 없다 (유효성 검사)
  - [ ] 저장 시 해당 컬럼의 하단에 카드가 추가된다

#### FR-C2: 카드 조회
- Description: 모든 컬럼의 카드를 조회할 수 있다
- Acceptance Criteria:
  - [ ] 각 카드에 제목·설명·상태가 표시된다
  - [ ] 컬럼별로 카드 목록이 구분되어 렌더링된다

#### FR-C3: 카드 편집
- Description: 기존 카드의 제목 및 설명을 수정할 수 있다
- Acceptance Criteria:
  - [ ] 카드 클릭 시 편집 모달 또는 인라인 편집이 활성화된다
  - [ ] 제목과 설명을 수정하고 저장할 수 있다
  - [ ] 저장 없이 취소하면 기존 값이 유지된다

#### FR-C4: 카드 삭제
- Description: 카드를 보드에서 제거할 수 있다
- Acceptance Criteria:
  - [ ] 카드에 삭제 버튼(아이콘)이 표시된다
  - [ ] 삭제 전 확인 절차(confirm dialog)가 제공된다
  - [ ] 삭제된 카드는 보드에서 즉시 사라진다

### 드래그 앤 드롭 (4) — 완전한 DnD 경험

#### FR-D1: 컬럼 간 카드 이동
- Description: 카드를 드래그하여 다른 컬럼으로 이동하면 상태가 변경된다
- Acceptance Criteria:
  - [ ] 다른 컬럼에 드롭하면 해당 컬럼의 상태로 자동 변경된다
  - [ ] 이동 후 카드가 대상 컬럼에 즉시 표시된다

#### FR-D2: 컬럼 내 순서 재정렬
- Description: 같은 컬럼 내에서 카드 순서(우선순위)를 변경할 수 있다
- Acceptance Criteria:
  - [ ] 같은 컬럼 내에서 카드 간 드래그로 순서를 바꿀 수 있다
  - [ ] 변경된 순서가 즉시 반영되고 저장된다

#### FR-D3: 드래그 시각적 피드백
- Description: 드래그 중 상태와 드롭 가능 위치를 시각적으로 표시한다
- Acceptance Criteria:
  - [ ] 카드를 드래그하면 opacity 변경·그림자 등으로 드래그 중임을 표시한다
  - [ ] 드롭 가능한 영역 진입 시 하이라이트 효과와 placeholder가 나타난다

#### FR-D4: 드래그 취소 및 복귀
- Description: 유효하지 않은 드롭 시 카드가 원래 위치로 복귀한다
- Acceptance Criteria:
  - [ ] 유효하지 않은 영역에 드롭하거나 ESC 키를 누르면 원래 위치로 복귀한다
  - [ ] 복귀 시 애니메이션이 제공된다

### 칼럼 관리 (2) — 3개 고정 칼럼

#### FR-L1: 보드 레이아웃
- Description: "할 일", "진행 중", "완료" 세 개의 컬럼이 수평으로 나열된 보드를 렌더링한다
- Acceptance Criteria:
  - [ ] 세 컬럼이 동시에 화면에 표시된다
  - [ ] 각 컬럼에 헤더(컬럼명)와 카드 목록이 표시된다

#### FR-L2: 컬럼 카드 수 표시
- Description: 각 컬럼 헤더에 현재 카드 수를 표시한다
- Acceptance Criteria:
  - [ ] 각 컬럼 헤더에 현재 카드 수(badge)가 표시된다
  - [ ] 카드 추가·이동·삭제 시 카드 수가 실시간으로 갱신된다

### UI (3) — 반응형, 피드백, 접근성

#### FR-U1: 반응형 레이아웃
- Description: 데스크톱·태블릿·모바일 화면 크기에 맞는 반응형 레이아웃을 제공한다
- Acceptance Criteria:
  - [ ] 모바일(360px 이상) 화면에서 레이아웃이 깨지지 않는다
  - [ ] 태블릿(768px 이상)에서도 정상 동작한다

#### FR-U2: 시각적 피드백
- Description: 카드 생성·이동·삭제 시 사용자에게 시각적 피드백을 제공한다
- Acceptance Criteria:
  - [ ] 카드 조작 시 애니메이션 또는 토스트 알림이 표시된다

#### FR-U3: 키보드 접근성
- Description: 드래그 앤 드롭을 키보드(방향키·Enter·Space)로도 조작할 수 있다
- Acceptance Criteria:
  - [ ] 키보드만으로 카드 선택·이동·상태 변경이 가능하다
  - [ ] 포커스 이동 시 시각적 포커스 인디케이터가 표시된다

### 데이터 (2) — 저장/불러오기

#### FR-P1: 자동 저장
- Description: 카드 변경 시마다 LocalStorage에 자동 저장된다
- Acceptance Criteria:
  - [ ] 카드 추가·수정·삭제·이동·순서 변경 시 즉시 저장된다

#### FR-P2: 상태 복원
- Description: 페이지 로드 시 마지막 보드 상태를 복원한다
- Acceptance Criteria:
  - [ ] 페이지 재방문 시 마지막 보드 상태가 100% 동일하게 복원된다

## Non-Functional Requirements

### Performance
- 드래그 인터랙션은 60fps를 유지한다
- 초기 페이지 로딩(FCP)은 2초 이내를 목표로 한다

### Accessibility
- WCAG 2.1 Level AA 기준을 충족한다 (색상 대비 4.5:1 이상, ARIA 레이블)
- 키보드만으로도 카드 이동 및 상태 변경이 가능해야 한다
- 스크린 리더를 위한 상태 변경 알림(live region)을 제공한다

### Compatibility
- Chrome·Firefox·Safari·Edge 최신 2개 버전을 지원한다
- 모바일(iOS Safari, Android Chrome) 터치 드래그를 지원한다
- 태블릿 환경(768px 이상)에서도 정상 동작한다

### Security
- 카드 제목·설명 출력 시 이스케이프 처리하여 XSS를 방지한다
- 향후 백엔드 연동 시 CSRF 방지 토큰을 적용한다
- 사용자 입력에 대한 길이 및 형식 검증을 수행한다 (제목 최대 200자)
- LocalStorage에 민감정보를 저장하지 않는다

## Constraints & Assumptions

### Constraints
- **프론트엔드 중심**: 별도 서버·DB 없이 LocalStorage를 사용한다. 백엔드는 후속 단계에서 확장한다.
- **단일 사용자**: 로그인·인증 및 실시간 다중 사용자 협업은 초기 범위 외.
- **고정 컬럼**: 상태는 할 일/진행 중/완료 3가지로 고정하며, 컬럼 추가·삭제는 범위 외.

### Assumptions
- 전체 카드 수 최대 100개를 기준으로 성능을 설계한다.
- 사용자는 Compatibility에 명시된 모던 브라우저를 사용한다고 가정한다.

## Success Criteria
- [ ] 카드 CRUD(생성·조회·수정·삭제)가 정상 동작한다
- [ ] 드래그 앤 드롭으로 카드 이동 시 상태가 정확히 변경된다
- [ ] 같은 컬럼 내 카드 순서 재정렬이 정상 반영된다
- [ ] 페이지 새로고침 후 보드 상태가 100% 동일하게 복원된다
- [ ] 데스크톱(마우스)·모바일(터치) 양쪽에서 드래그 앤 드롭이 동작한다
- [ ] 모바일(360px 이상) 화면에서 레이아웃이 깨지지 않는다
- [ ] XSS 취약점이 없다 (보안 검사 통과)
- [ ] 키보드만으로 카드 이동·상태 변경이 가능하다 (접근성 감사 통과)
- [ ] 카드 100개 환경에서 드래그 시 60fps를 유지한다

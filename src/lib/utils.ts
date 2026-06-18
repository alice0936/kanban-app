export const TITLE_MAX_LENGTH = 200;

export function generateId(): string {
  return crypto.randomUUID();
}

export function sanitizeText(value: string): string {
  return value.trim();
}

export function validateTitle(title: string): string | null {
  const trimmed = sanitizeText(title);
  if (!trimmed) return '제목을 입력해주세요.';
  if (trimmed.length > TITLE_MAX_LENGTH) return `제목은 ${TITLE_MAX_LENGTH}자 이하로 입력해주세요.`;
  return null;
}

// immutable 배열 재정렬 — 인덱스 from → to
export function reorder<T>(list: T[], from: number, to: number): T[] {
  const result = [...list];
  const [removed] = result.splice(from, 1);
  result.splice(to, 0, removed);
  return result;
}

export function clsx(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

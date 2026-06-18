import { validateTitle, sanitizeText, reorder, TITLE_MAX_LENGTH } from '@/lib/utils';

describe('validateTitle', () => {
  it('빈 문자열은 오류 메시지를 반환한다', () => {
    expect(validateTitle('')).toBe('제목을 입력해주세요.');
  });

  it('공백만 있는 문자열은 오류 메시지를 반환한다', () => {
    expect(validateTitle('   ')).toBe('제목을 입력해주세요.');
  });

  it('200자 초과는 오류 메시지를 반환한다', () => {
    expect(validateTitle('a'.repeat(TITLE_MAX_LENGTH + 1))).toBeTruthy();
  });

  it('유효한 제목은 null을 반환한다', () => {
    expect(validateTitle('할 일 제목')).toBeNull();
  });
});

describe('sanitizeText', () => {
  it('앞뒤 공백을 제거한다', () => {
    expect(sanitizeText('  hello  ')).toBe('hello');
  });
});

describe('reorder', () => {
  it('배열 요소의 순서를 변경한다', () => {
    const list = ['a', 'b', 'c', 'd'];
    expect(reorder(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('원본 배열을 변경하지 않는다', () => {
    const list = ['a', 'b', 'c'];
    reorder(list, 0, 1);
    expect(list).toEqual(['a', 'b', 'c']);
  });
});

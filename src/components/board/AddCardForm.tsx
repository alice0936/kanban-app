'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { TITLE_MAX_LENGTH } from '@/lib/utils';

interface AddCardFormProps {
  onAdd: (title: string, description?: string) => string | null;
}

export function AddCardForm({ onAdd }: AddCardFormProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onAdd(title, description || undefined);
    if (err) {
      setError(err);
      return;
    }
    setTitle('');
    setDescription('');
    setError('');
    setOpen(false);
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setError('');
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') handleCancel();
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-1.5 px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        aria-label="카드 추가"
      >
        <span aria-hidden="true">+</span> 카드 추가
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex flex-col gap-2 p-2">
      <Input
        ref={inputRef}
        label="제목"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError('');
        }}
        maxLength={TITLE_MAX_LENGTH}
        showCount
        error={error}
        placeholder="카드 제목을 입력하세요"
        aria-required="true"
      />
      <Textarea
        label="설명 (선택)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="설명을 입력하세요"
      />
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCancel}>
          취소
        </Button>
        <Button type="submit" size="sm">
          추가
        </Button>
      </div>
    </form>
  );
}

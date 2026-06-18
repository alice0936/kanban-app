'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';

interface DeleteConfirmDialogProps {
  cardTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmDialog({ cardTitle, onConfirm, onCancel }: DeleteConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-6 flex flex-col gap-4">
        <h2 id="delete-dialog-title" className="text-base font-semibold text-slate-800">
          카드 삭제
        </h2>
        <p id="delete-dialog-desc" className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">&ldquo;{cardTitle}&rdquo;</span> 카드를 삭제하시겠습니까?
          <br />
          <span className="text-slate-400 text-xs mt-1 block">이 작업은 되돌릴 수 없습니다.</span>
        </p>
        <div className="flex gap-2 justify-end">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
            취소
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            삭제
          </Button>
        </div>
      </div>
    </div>
  );
}

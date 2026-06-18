import { InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  showCount?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, showCount, maxLength, className, id, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  const currentLength = typeof props.value === 'string' ? props.value.length : 0;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        maxLength={maxLength}
        {...props}
        className={clsx(
          'rounded-md border px-3 py-2 text-sm text-slate-900',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
          error ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white',
          className
        )}
      />
      <div className="flex justify-between">
        {error && <p className="text-xs text-red-500" role="alert">{error}</p>}
        {showCount && maxLength && (
          <p className={clsx('text-xs ml-auto', currentLength >= maxLength ? 'text-red-500' : 'text-slate-400')}>
            {currentLength}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
});

import { clsx } from '@/lib/utils';

type Variant = 'default' | 'blue' | 'green' | 'orange';

interface BadgeProps {
  count: number;
  variant?: Variant;
  className?: string;
}

const variants: Record<Variant, string> = {
  default: 'bg-slate-200 text-slate-600',
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  orange: 'bg-orange-100 text-orange-700',
};

export function Badge({ count, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold',
        variants[variant],
        className
      )}
      aria-label={`${count}개의 카드`}
    >
      {count}
    </span>
  );
}

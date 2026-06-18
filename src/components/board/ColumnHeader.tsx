import { Badge } from '@/components/ui/Badge';
import type { ColumnId } from '@/types/board';

interface ColumnHeaderProps {
  columnId: ColumnId;
  title: string;
  count: number;
}

const badgeVariants: Record<ColumnId, 'default' | 'blue' | 'orange' | 'green'> = {
  todo: 'default',
  'in-progress': 'orange',
  done: 'green',
};

export function ColumnHeader({ columnId, title, count }: ColumnHeaderProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5">
      <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
      <Badge count={count} variant={badgeVariants[columnId]} />
    </div>
  );
}

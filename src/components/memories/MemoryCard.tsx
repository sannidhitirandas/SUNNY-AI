import React from 'react';
import { Memory } from '@/types/memory';
import { AppCard } from '../ui/AppCard';
import { Badge } from '../ui/Badge';
import { ShieldCheck, Pencil, Trash2 } from 'lucide-react';

interface MemoryCardProps {
  memory: Memory;
  onEdit: (memory: Memory) => void;
  onDelete: (id: string) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({
  memory,
  onEdit,
  onDelete,
}) => {
  const getCategoryBadgeVariant = (cat: string) => {
    switch (cat) {
      case 'personal':
        return 'purple';
      case 'relationships':
        return 'yellow';
      case 'events':
        return 'green';
      default:
        return 'purple';
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return '';
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to forget "${memory.title}"? This cannot be undone.`)) {
      onDelete(memory.id);
    }
  };

  return (
    <AppCard className="sunny-memory-card sunny-memory-card-surface group mb-0 rounded-[24px] border p-4 transition-all duration-200 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            label={memory.category.toUpperCase()}
            variant={getCategoryBadgeVariant(memory.category) as any}
          />
          {memory.isDemoData && (
            <Badge label="Sample" variant="muted" />
          )}
        </div>
        <span className="shrink-0 text-[11px] text-[#AA92CC]">{formatDate(memory.createdAt)}</span>
      </div>

      <h3 className="mb-1.5 text-[17px] font-semibold tracking-tight text-white">
        {memory.title}
      </h3>
      <p className="mb-5 text-sm leading-relaxed text-[#D6C2F2]">
        {memory.content}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
        <div className="flex items-center gap-1.5 text-xs text-[#B9AACA]">
          <ShieldCheck size={14} className="text-[#A8D9A0]" />
          <span>Consent confirmed</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(memory)}
            className="sunny-memory-edit-button flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all active:scale-95"
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="sunny-memory-delete-button flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all active:scale-95"
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </AppCard>
  );
};

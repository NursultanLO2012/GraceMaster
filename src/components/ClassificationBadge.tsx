import { CLASSIFICATION_META, type MoveClassification } from '../types/chess';

interface ClassificationBadgeProps {
  classification: MoveClassification;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ClassificationBadgeProps['size']>, string> = {
  xs: 'w-[18px] h-[18px] text-[9px]',
  sm: 'w-[22px] h-[22px] text-[10px]',
  md: 'w-[26px] h-[26px] text-[11px]',
  lg: 'w-[34px] h-[34px] text-[14px]',
};

export function ClassificationBadge({
  classification,
  size = 'md',
  className = '',
}: ClassificationBadgeProps) {
  const meta = CLASSIFICATION_META[classification];
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-display font-extrabold leading-none tracking-tighter shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.45)] ring-1 ring-black/25 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: meta.color,
        color: meta.textColor,
      }}
      title={`${meta.labelRu} — ${meta.descriptionRu}`}
      aria-label={meta.labelRu}
    >
      {meta.symbol}
    </span>
  );
}

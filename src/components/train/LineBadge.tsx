import { getLineColor } from '@/lib/train-helpers';

interface LineBadgeProps {
  country: string;
  lineNo: string;
  size?: 'sm' | 'md';
}

export function LineBadge({ country, lineNo, size = 'md' }: LineBadgeProps) {
  const bgColor = getLineColor(country, lineNo);
  const sizeClasses =
    size === 'sm' ? 'px-1.5 py-0.5 text-sm min-w-[28px]' : 'px-2 py-0.5 text-lg min-w-[40px]';

  return (
    <span
      className={`inline-flex items-center justify-center rounded text-white font-bold shadow-sm ${sizeClasses}`}
      style={{ backgroundColor: bgColor }}
    >
      {lineNo}
    </span>
  );
}
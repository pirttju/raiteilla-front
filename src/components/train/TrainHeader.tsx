import { SectionCard } from '@/components/ui/SectionCard';
import { LineBadge } from '@/components/train/LineBadge';
import { formatStationTime } from '@/lib/utils';

interface TrainHeaderProps {
  train: {
    origin_name: string;
    destination_name: string;
    line_no?: string;
    headcode?: string;
    train_type: string;
    train_number: string;
    company: string;
    cancelled?: boolean;
    schedule: Array<{ departure?: string }>;
  };
  country: string;
  lang: string;
  date: string;
  cancelledLabel: string;
}

export function TrainHeader({
  train,
  country,
  lang,
  date,
  cancelledLabel,
}: TrainHeaderProps) {
  const startTime = train.schedule[0]?.departure
    ? formatStationTime(train.schedule[0].departure, country, lang)
    : '';

  return (
    <SectionCard className="border-l-4 border-blue-600 dark:border-blue-500">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
        {startTime} {train.origin_name}&ndash;{train.destination_name}
      </h1>

      <div className="text-xl font-semibold text-blue-800 mb-1 flex items-center gap-2 dark:text-blue-300">
        {train.line_no && <LineBadge country={country} lineNo={train.line_no} />}
        <span>
          {train.headcode || `${train.train_type} ${train.train_number}`}
        </span>
      </div>

      <div className="text-sm text-gray-500 mb-1 tracking-wide dark:text-gray-400">
        {train.company} • {new Date(date).toLocaleDateString(lang)}
      </div>

      {train.cancelled && (
        <div className="mt-1">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-red-600 text-white shadow-sm text-sm min-w-[64px]">
            {cancelledLabel}
          </span>
        </div>
      )}
    </SectionCard>
  );
}
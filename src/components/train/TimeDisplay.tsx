import { formatStationTime, checkIsLate } from '@/lib/utils';

const RED_TEXT = 'text-red-600 dark:text-red-400';

interface ScheduledTimeProps {
  time?: string | null;
  cancelled?: boolean;
  country: string;
  lang: string;
}

export function ScheduledTime({ time, cancelled, country, lang }: ScheduledTimeProps) {
  return (
    <div className={cancelled ? `line-through ${RED_TEXT}` : ''}>
      {formatStationTime(time, country, lang)}
    </div>
  );
}

interface ActualTimeProps {
  scheduled?: string | null;
  actual?: string | null;
  estimated?: string | null;
  unknown?: boolean;
  country: string;
  lang: string;
}

export function ActualTime({
  scheduled,
  actual,
  estimated,
  unknown,
  country,
  lang,
}: ActualTimeProps) {
  if (actual) {
    const isLate = checkIsLate(scheduled, actual);
    return (
      <span className={`font-bold ${isLate ? RED_TEXT : ''}`}>
        {formatStationTime(actual, country, lang)}
      </span>
    );
  }

  if (unknown) {
    return <span className={`font-bold ${RED_TEXT}`}>?</span>;
  }

  if (estimated) {
    return <span className="italic">~{formatStationTime(estimated, country, lang)}</span>;
  }

  return <>-</>;
}
import { getStationSchedule, getStationInfo } from '@/lib/api';
import { getDictionary } from '@/lib/dictionary';
import { formatStationTime, checkIsLate } from '@/lib/utils';
import Link from 'next/link';
import lineColoursData from '@/lib/line_colours.json';

interface PageProps {
  params: Promise<{
    lang: string;
    country: string;
    id: string;
    date: string;
  }>;
}

// Helper to calculate previous, next, and localized current date
function getAdjacentDates(dateStr: string, lang: string) {
  // Append 'T00:00:00' to prevent timezone shifts when parsing YYYY-MM-DD
  const currentDate = new Date(`${dateStr}T00:00:00`);
  
  const prevDate = new Date(currentDate);
  prevDate.setDate(currentDate.getDate() - 1);
  
  const nextDate = new Date(currentDate);
  nextDate.setDate(currentDate.getDate() + 1);

  const formatDateString = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return {
    prev: formatDateString(prevDate),
    currentFormatted: currentDate.toLocaleDateString(lang, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    next: formatDateString(nextDate),
  };
}

export default async function StationPage({ params }: PageProps) {
  const { lang, country, id, date } = await params;

  const dict = await getDictionary(lang);
  const schedule = await getStationSchedule(country as any, id, date);
  const info = await getStationInfo(country as any, id);
  const lineColors = lineColoursData as Record<string, Record<string, string>>;

  const { prev, currentFormatted, next } = getAdjacentDates(date, lang);

  return (
    <div className="container mx-auto p-4 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Header and Station Info */}
      <h1 className="text-3xl font-bold mb-4">{info?.name} ({info?.commercial_code || id})</h1>
      
      {/* Date Navigation Bar */}
      <div className="flex items-center justify-between mb-6 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
        <Link
          href={`/${lang}/station/${country}/${id}/${prev}`}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md bg-white hover:bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-700 shadow-sm transition-colors text-slate-700 dark:text-slate-200"
          title={prev}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          {dict.station.prevDate}
        </Link>

        <span className="text-sm md:text-base font-semibold text-slate-700 dark:text-slate-200">
          {currentFormatted}
        </span>

        <Link
          href={`/${lang}/station/${country}/${id}/${next}`}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md bg-white hover:bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-700 shadow-sm transition-colors text-slate-700 dark:text-slate-200"
          title={next}
        >
          {dict.station.nextDate}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded shadow dark:bg-gray-800 dark:shadow-none">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 border-b dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200">
            <tr>
              <th className="p-3 text-center">{dict.station.arrival}</th>
              <th className="p-3 text-center">{dict.station.actual}</th>
              <th className="p-3 text-center">{dict.station.departure}</th>
              <th className="p-3 text-center">{dict.station.actual}</th>
              <th className="p-3">{dict.search.train}</th>
              <th className="p-3">{dict.train.route}</th>
              <th className="p-3 text-center">{dict.station.track}</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((train, idx) => {
              const isArrivalLate = checkIsLate(train.arrival, train.actual_arrival);
              const isDepartureLate = checkIsLate(train.departure, train.actual_departure);
              const trainFeed = train.feed_id || country;

              const colorHex =
                train.line_no &&
                (lineColors[trainFeed]?.[train.line_no] ?? lineColors[country]?.[train.line_no]);
              const lineBgColor = colorHex ? `#${colorHex}` : '#404040';

              const redTextClass = 'text-red-600 dark:text-red-400'; 
              const blueTextClass = 'text-blue-600 dark:text-blue-400';

              return (
                <tr 
                  key={idx} 
                  className="border-b hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50"
                >
                  {/* Scheduled Arrival */}
                  <td className="p-3 text-center">
                    <div className={train.cancelled_arrival ? `line-through ${redTextClass}` : ''}>
                      {formatStationTime(train.arrival, country, lang)}
                    </div>
                  </td>
                  
                  {/* Actual Arrival */}
                  <td className="p-3 text-center">
                    {train.actual_arrival ? (
                      <span className={`font-bold ${isArrivalLate ? redTextClass : ''}`}>
                        {formatStationTime(train.actual_arrival, country, lang)}
                      </span>
                    ) : train.unknown_arrival ? (
                      <span className={`font-bold ${redTextClass}`}>?</span>
                    ) : train.estimated_arrival ? (
                      <span className="italic">
                        ~{formatStationTime(train.estimated_arrival, country, lang)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>

                  {/* Scheduled Departure */}
                  <td className="p-3 text-center">
                    <div className={train.cancelled_departure ? `line-through ${redTextClass}` : ''}>
                       {formatStationTime(train.departure, country, lang)}
                    </div>
                  </td>

                  {/* Actual Departure */}
                  <td className="p-3 text-center">
                    {train.actual_departure ? (
                      <span className={`font-bold ${isDepartureLate ? redTextClass : ''}`}>
                        {formatStationTime(train.actual_departure, country, lang)}
                      </span>
                    ) : train.unknown_departure ? (
                      <span className={`font-bold ${redTextClass}`}>?</span>
                    ) : train.estimated_departure ? (
                      <span className="italic">
                        ~{formatStationTime(train.estimated_departure, country, lang)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>

                  <td className="p-3">
                    <Link 
                      href={`/${lang}/train/${trainFeed}/${train.departure_date}/${train.train_number}`} 
                      className={`${blueTextClass} font-bold hover:underline`}
                    >
                      {train.headcode ? train.headcode : `${train.train_type} ${train.train_number}`}
                    </Link>
                  </td>
                  <td className="p-3">
                    {train.line_no && (
                      <span 
                        className="inline-flex items-center justify-center px-2 py-0.5 rounded text-white font-bold shadow-sm text-xs min-w-[20px]"
                        style={{ backgroundColor: lineBgColor }}
                      >
                        {train.line_no}
                      </span>
                    )} {train.origin_name}&ndash;{train.destination_name}
                  </td>
                  <td className={`p-3 text-center font-bold ${blueTextClass}`}>
                    {train.platform || '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
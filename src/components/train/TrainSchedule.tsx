import { SectionCard } from '@/components/ui/SectionCard';
import { ScheduledTime, ActualTime } from '@/components/train/TimeDisplay';

interface ScheduleStop {
  station: string;
  name: string;
  commercial_stop?: boolean;
  arrival?: string;
  actual_arrival?: string;
  estimated_arrival?: string;
  unknown_arrival?: boolean;
  cancelled_arrival?: boolean;
  departure?: string;
  actual_departure?: string;
  estimated_departure?: string;
  unknown_departure?: boolean;
  cancelled_departure?: boolean;
  platform?: string;
}

interface TrainScheduleProps {
  schedule: ScheduleStop[];
  country: string;
  lang: string;
  labels: {
    timetable: string;
    station: string;
    arrival: string;
    departure: string;
    actual: string;
    track: string;
  };
}

export function TrainSchedule({ schedule, country, lang, labels }: TrainScheduleProps) {
  return (
    <SectionCard title={labels.timetable} icon="🕒">
      <div className="overflow-x-auto bg-white rounded shadow dark:bg-gray-800 dark:shadow-none">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 border-b dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200">
            <tr>
              <th className="p-3">{labels.station}</th>
              <th className="p-3 text-center">{labels.arrival}</th>
              <th className="p-3 text-center">{labels.actual}</th>
              <th className="p-3 text-center">{labels.departure}</th>
              <th className="p-3 text-center">{labels.actual}</th>
              <th className="p-3 text-center">{labels.track}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {schedule.map((stop, idx) => {
              const rowColor =
                stop.commercial_stop === false
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'text-gray-900 dark:text-gray-200';

              return (
                <tr
                  key={`${stop.station}-${idx}`}
                  className={`hover:bg-blue-50 transition dark:hover:bg-blue-900/20 ${rowColor}`}
                >
                  <td className="p-3 font-medium">{stop.name}</td>
                  <td className="p-3 text-center">
                    <ScheduledTime
                      time={stop.arrival}
                      cancelled={stop.cancelled_arrival}
                      country={country}
                      lang={lang}
                    />
                  </td>
                  <td className="p-3 text-center">
                    <ActualTime
                      scheduled={stop.arrival}
                      actual={stop.actual_arrival}
                      estimated={stop.estimated_arrival}
                      unknown={stop.unknown_arrival}
                      country={country}
                      lang={lang}
                    />
                  </td>
                  <td className="p-3 text-center">
                    <ScheduledTime
                      time={stop.departure}
                      cancelled={stop.cancelled_departure}
                      country={country}
                      lang={lang}
                    />
                  </td>
                  <td className="p-3 text-center">
                    <ActualTime
                      scheduled={stop.departure}
                      actual={stop.actual_departure}
                      estimated={stop.estimated_departure}
                      unknown={stop.unknown_departure}
                      country={country}
                      lang={lang}
                    />
                  </td>
                  <td className="p-3 text-center font-bold text-blue-600 dark:text-blue-400">
                    {stop.platform || '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
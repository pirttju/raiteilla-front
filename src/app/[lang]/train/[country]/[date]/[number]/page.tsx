import { getTrainDetails, getTrainComposition } from '@/lib/api';
import { getDictionary } from '@/lib/dictionary';
import { TrainHeader } from '@/components/train/TrainHeader';
import { TrainCompositions } from '@/components/train/composition/TrainCompositions';
import { TrainSchedule } from '@/components/train/TrainSchedule';

interface PageProps {
  params: Promise<{
    lang: string;
    country: string;
    date: string;
    number: string;
  }>;
}

export default async function TrainPage({ params }: PageProps) {
  const { lang, country, date, number } = await params;

  const [dict, train, compositions] = await Promise.all([
    getDictionary(lang),
    getTrainDetails(country as any, date, number),
    getTrainComposition(country as any, date, number),
  ]);

  if (!train) {
    return (
      <div className="p-8 dark:text-gray-100">
        {dict.search.trainNotFound || 'Train not found'}
      </div>
    );
  }

  const stationNames: Record<string, string> = Object.fromEntries(
    train.schedule.map((stop: { station: string; name: string }) => [
      stop.station,
      stop.name,
    ])
  );

  return (
    <div className="w-full p-4 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <TrainHeader
        train={train}
        country={country}
        lang={lang}
        date={date}
        cancelledLabel={dict.train.cancelled}
      />

      {compositions && (
        <TrainCompositions
          compositions={compositions}
          stationNames={stationNames}
          country={country}
          title={dict.train.composition}
        />
      )}

      <TrainSchedule
        schedule={train.schedule}
        country={country}
        lang={lang}
        labels={{
          timetable: dict.train.timetable,
          station: dict.search.station,
          arrival: dict.station.arrival,
          departure: dict.station.departure,
          actual: dict.station.actual,
          track: dict.station.track,
        }}
      />
    </div>
  );
}
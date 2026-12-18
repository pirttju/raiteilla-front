import { SectionCard } from '@/components/ui/SectionCard';
import { CompositionLeg, CompositionLegData } from './CompositionLeg';

interface TrainCompositionsProps {
  compositions: CompositionLegData[];
  stationNames: Record<string, string>;
  country: string;
  title: string;
}

export function TrainCompositions({
  compositions,
  stationNames,
  country,
  title,
}: TrainCompositionsProps) {
  if (!compositions.length) return null;

  return (
    <SectionCard title={title} icon="🚆">
      <div className="space-y-6">
        {compositions.map((comp, idx) => (
          <CompositionLeg
            key={`${comp.begin_station_short_code}-${comp.end_station_short_code}-${idx}`}
            composition={comp}
            stationNames={stationNames}
            country={country}
          />
        ))}
      </div>
    </SectionCard>
  );
}
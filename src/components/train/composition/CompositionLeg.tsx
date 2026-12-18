import { getVehicleBadgeStatus, VehicleLike } from '@/lib/train-helpers';
import { VehicleItem } from './VehicleItem';

export interface CompositionLegData {
  begin_station_short_code: string;
  end_station_short_code: string;
  maximum_speed: number;
  total_length: number;
  groups: Array<{
    group_id?: string;
    vehicles: VehicleLike[];
  }>;
}

interface CompositionLegProps {
  composition: CompositionLegData;
  stationNames: Record<string, string>;
  country: string;
}

export function CompositionLeg({
  composition,
  stationNames,
  country,
}: CompositionLegProps) {
  const beginName =
    stationNames[composition.begin_station_short_code] ||
    composition.begin_station_short_code;
  const endName =
    stationNames[composition.end_station_short_code] ||
    composition.end_station_short_code;

  const hasAnyHeaderBadge = composition.groups.some((group) =>
    group.vehicles.some((v) => getVehicleBadgeStatus(v).hasBadge)
  );

  return (
    <div className="relative">
      <div className="mb-4 pb-2 border-b flex justify-between items-end dark:border-gray-700">
        <h3 className="font-bold text-lg text-blue-900 dark:text-blue-300">
          {beginName}&ndash;{endName}
        </h3>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {composition.maximum_speed} km/h • {composition.total_length} m
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-end min-w-max px-2 justify-start py-2">
          {/* Direction Arrow */}
          <div className="flex flex-col items-center justify-center mb-4 opacity-50 text-gray-400 dark:text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>
          </div>

          {composition.groups.map((group, gIdx) => {
            const hasLocomotive = group.vehicles.some(
              (v) => v.vehicle_type === 'locomotive'
            );

            return (
              <div
                key={group.group_id ?? gIdx}
                className="flex flex-col items-center mx-1 first:ml-0 shrink-0"
              >
                <div className="flex items-end">
                  {group.vehicles.map((vehicle, vIdx) => (
                    <VehicleItem
                      key={`${gIdx}-${vIdx}`}
                      vehicle={vehicle}
                      index={vIdx}
                      totalInGroup={group.vehicles.length}
                      groupHasLocomotive={hasLocomotive}
                      country={country}
                      reserveBadgeSpace={hasAnyHeaderBadge}
                    />
                  ))}
                </div>

                {group.group_id && (
                  <div className="mt-2 pt-1 border-t border-gray-300 w-full text-center px-1 dark:border-gray-600">
                    <span className="text-xs text-gray-500 font-bold whitespace-nowrap block dark:text-gray-400">
                      {group.group_id}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
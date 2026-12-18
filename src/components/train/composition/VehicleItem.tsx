import Image from 'next/image';
import { resolveVehicleImage } from '@/lib/vehicles';
import {
  getFallbackVehicleIcon,
  getVehicleBadgeStatus,
  VehicleLike,
} from '@/lib/train-helpers';

interface VehicleItemProps {
  vehicle: VehicleLike;
  index: number;
  totalInGroup: number;
  groupHasLocomotive: boolean;
  country: string;
  reserveBadgeSpace: boolean;
}

export function VehicleItem({
  vehicle,
  index,
  totalInGroup,
  groupHasLocomotive,
  country,
  reserveBadgeSpace,
}: VehicleItemProps) {
  const vehicleClass = vehicle.vehicle_number;
  const pixelArt = resolveVehicleImage(country, vehicleClass, index);
  const iconSrc = !pixelArt
    ? getFallbackVehicleIcon(vehicle, index, totalInGroup, groupHasLocomotive)
    : '';

  const { hasBadge, showNoEntry, salesNumber } = getVehicleBadgeStatus(vehicle);

  return (
    <div className="flex flex-col items-center mx-0 shrink-0 group z-0 hover:z-10 transition-transform origin-bottom hover:scale-105">
      {reserveBadgeSpace && (
        <div className="h-5 mb-1 flex items-center justify-center">
          {hasBadge &&
            (showNoEntry ? (
              <div className="bg-white/90 rounded-full p-0.5 shadow-sm flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m4.9 4.9 14.2 14.2" />
                </svg>
              </div>
            ) : (
              <span className="bg-[#fef08a] text-gray-900 px-1.5 py-0.5 rounded shadow-sm border border-gray-300 font-bold text-xs leading-none">
                {salesNumber}
              </span>
            ))}
        </div>
      )}

      <div className="min-h-[32px] flex items-end justify-center">
        {pixelArt ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pixelArt.src}
            srcSet={pixelArt.srcSet}
            alt={vehicleClass || vehicle.vehicle_type}
            width={
              pixelArt.displayWidth !== undefined
                ? Math.round(pixelArt.displayWidth)
                : undefined
            }
            height={
              pixelArt.displayHeight !== undefined
                ? Math.round(pixelArt.displayHeight)
                : undefined
            }
            className="block max-w-none shrink-0 z-10"
            style={{
              imageRendering: 'pixelated',
              ...(pixelArt.displayWidth !== undefined && {
                width: `${pixelArt.displayWidth}px`,
              }),
              ...(pixelArt.displayHeight !== undefined && {
                height: `${pixelArt.displayHeight}px`,
              }),
            }}
          />
        ) : (
          <div className="relative flex items-end justify-center w-16 h-8">
            <Image
              src={iconSrc}
              alt={vehicle.vehicle_type}
              width={64}
              height={32}
              priority
              className="object-contain object-bottom z-10 dark:invert w-16 h-8"
            />
          </div>
        )}
      </div>

      <span className="text-xs text-gray-600 mt-1 leading-none whitespace-nowrap dark:text-gray-400">
        {vehicleClass}
      </span>
    </div>
  );
}
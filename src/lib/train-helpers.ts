import lineColoursData from '@/lib/line_colours.json';

const lineColors = lineColoursData as Record<string, Record<string, string>>;

export function getLineColor(country: string, lineNo?: string | null): string {
  if (lineNo && lineColors[country]?.[lineNo]) {
    return `#${lineColors[country][lineNo]}`;
  }
  return '#404040';
}

export interface VehicleLike {
  vehicle_number?: string;
  vehicle_type: string;
  sales_number?: string;
  sales_state?: string;
}

export function getVehicleBadgeStatus(vehicle: VehicleLike) {
  const salesNumInt = parseInt(vehicle.sales_number || '0', 10);
  const isNoEntryRange = Boolean(
    vehicle.sales_number && salesNumInt >= 990 && salesNumInt <= 999
  );
  const isClosed = vehicle.sales_state === 'closed';
  const showNoEntry = isNoEntryRange || isClosed;
  const hasBadge = Boolean(vehicle.sales_number) || showNoEntry;

  return { showNoEntry, hasBadge, salesNumber: vehicle.sales_number };
}

export function getFallbackVehicleIcon(
  vehicle: VehicleLike,
  index: number,
  totalInGroup: number,
  groupHasLocomotive: boolean
): string {
  if (groupHasLocomotive) {
    if (vehicle.vehicle_type === 'locomotive') return '/locomotive.svg';
    return '/wagon.svg';
  }

  if (totalInGroup === 1) return '/wagon_round.svg';
  if (index === 0) return '/wagon_front.svg';
  if (index === totalInGroup - 1) return '/wagon_rear.svg';

  return '/wagon.svg';
}
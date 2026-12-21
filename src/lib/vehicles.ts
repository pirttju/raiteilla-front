import fs from 'fs';
import path from 'path';

// Available pixel art images per country and lowercase vehicle_class.
// Supports resolutions via suffix (_1, _2, _4) and directional sides (_a_, _b_).
export const AVAILABLE_VEHICLES: Record<string, Record<string, string[]>> = {
  fi: {
    ced: ['ced_1.png', 'ced_2.png', 'ced_4.png'],
    cemt: ['cemt_1.png', 'cemt_2.png', 'cemt_4.png'],
    de: ['de_1.png', 'de_2.png', 'de_4.png'],
    dm7: ['dm7_1.png', 'dm7_2.png', 'dm7_4.png'],
    dr19: ['dr19_1.png', 'dr19_2.png', 'dr19_4.png'],
    dv12: ['dv12_1.png', 'dv12_2.png', 'dv12_4.png'],
    ed: ['ed_1.png', 'ed_2.png', 'ed_4.png'],
    edg: ['edg_1.png', 'edg_2.png', 'edg_4.png'],
    eds: ['eds_1.png', 'eds_2.png', 'eds_4.png'],
    edfs: ['edfs_1.png', 'edfs_2.png', 'edfs_4.png'],
    edm: ['edm_1.png', 'edm_2.png', 'edm_4.png'],
    edo: ['edo_a_1.png', 'edo_a_2.png', 'edo_a_4.png', 'edo_b_1.png', 'edo_b_2.png', 'edo_b_4.png'],
    erd: ['erd_1.png', 'erd_2.png', 'erd_4.png'],
    gd: ['gd_1.png', 'gd_2.png', 'gd_4.png'],
    gfot: ['gfot_1.png', 'gfot_2.png', 'gfot_4.png'],
    rx: ['rx_1.png', 'rx_2.png', 'rx_4.png'],
    sm7: ['sm7_1.png', 'sm7_2.png', 'sm7_4.png'],
    sr1: ['sr1_1.png', 'sr1_2.png', 'sr1_4.png'],
    sr2: ['sr2_1.png', 'sr2_2.png', 'sr2_4.png'],
    sr3: ['sr3_1.png', 'sr3_2.png', 'sr3_4.png'],
    vr1: ['vr1_1.png', 'vr1_2.png', 'vr1_4.png'],
  },
};

export type VehicleSide = 'a' | 'b';

interface ParsedVehicleFile {
  filename: string;
  side: VehicleSide | null;
  scale: number;
}

export interface ResolvedVehicleImage {
  src?: string;
  srcSet?: string;
  displayWidth?: number;
  displayHeight?: number;
}

const pngDimensionCache = new Map<string, { width: number; height: number } | null>();

function parseVehicleFilename(filename: string): ParsedVehicleFile {
  const directionalWithScale = filename.match(/_(a|b)_(\d+)\.[^.]+$/i);
  if (directionalWithScale) {
    return {
      filename,
      side: directionalWithScale[1].toLowerCase() as VehicleSide,
      scale: parseInt(directionalWithScale[2], 10) || 1,
    };
  }

  const directionalNoScale = filename.match(/_(a|b)\.[^.]+$/i);
  if (directionalNoScale) {
    return {
      filename,
      side: directionalNoScale[1].toLowerCase() as VehicleSide,
      scale: 1,
    };
  }

  const scaleOnly = filename.match(/_(\d+)\.[^.]+$/i);
  if (scaleOnly) {
    return {
      filename,
      side: null,
      scale: parseInt(scaleOnly[1], 10) || 1,
    };
  }

  return { filename, side: null, scale: 1 };
}

function getPngDimensions(
  country: string,
  filename: string
): { width: number; height: number } | null {
  const cacheKey = `${country}/${filename}`;
  const useCache = process.env.NODE_ENV === 'production';

  if (useCache && pngDimensionCache.has(cacheKey)) {
    return pngDimensionCache.get(cacheKey) ?? null;
  }

  let result: { width: number; height: number } | null = null;
  let fd: number | undefined;

  try {
    const filePath = path.join(process.cwd(), 'public', 'vehicles', country, filename);
    const buffer = Buffer.alloc(24);
    fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, buffer, 0, 24, 0);

    // Verify PNG signature and read IHDR width/height (bytes 16..23)
    const isPng =
      bytesRead >= 24 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;

    if (isPng) {
      result = {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
  } catch {
    result = null;
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // Ignore close error
      }
    }
  }

  if (useCache) {
    pngDimensionCache.set(cacheKey, result);
  }

  return result;
}

export function resolveVehicleImage(
  country: string,
  vehicleClass: string | undefined | null,
  vIdx: number
): ResolvedVehicleImage | null {
  const normalizedCountry = (country || '').trim().toLowerCase();
  const normalizedClass = (vehicleClass || '').trim().toLowerCase();

  if (!normalizedCountry || !normalizedClass) return null;

  const countryVehicles = AVAILABLE_VEHICLES[normalizedCountry];
  if (!countryVehicles) return null;

  const files = countryVehicles[normalizedClass];
  if (!files || files.length === 0) return null;

  const parsed = files.map(parseVehicleFilename);
  const hasDirectional = parsed.some((f) => f.side !== null);

  let selected: ParsedVehicleFile[];
  if (hasDirectional) {
    // Default to side 'a'; use side 'b' when vIdx === 0
    const desiredSide: VehicleSide = vIdx === 0 ? 'b' : 'a';
    selected = parsed.filter((f) => f.side === desiredSide);
    if (selected.length === 0) {
      selected = parsed.filter((f) => f.side === 'a');
    }
    if (selected.length === 0) {
      selected = parsed;
    }
  } else {
    selected = parsed;
  }

  selected.sort((a, b) => a.scale - b.scale);

  const variants = selected.map((item) => ({
    ...item,
    url: `/vehicles/${normalizedCountry}/${item.filename}`,
  }));

  const primary = variants[0];
  const rawDims = getPngDimensions(normalizedCountry, primary.filename);
  const displayWidth = rawDims ? rawDims.width / primary.scale : undefined;
  const displayHeight = rawDims ? rawDims.height / primary.scale : undefined;

  // Single 1x image can be supplied directly via src
  if (variants.length === 1 && primary.scale === 1) {
    return {
      src: primary.url,
      displayWidth,
      displayHeight,
    };
  }

  const srcSet = variants.map((v) => `${v.url} ${v.scale}x`).join(', ');
  const has1x = variants.some((v) => v.scale === 1);

  // If 1x exists or explicit 1x CSS dimensions were resolved, supply both src and srcSet.
  // Otherwise omit src so the browser uses srcset's density-corrected intrinsic size (e.g. 2x -> 50%).
  return {
    src: has1x || (displayWidth !== undefined && displayHeight !== undefined) ? primary.url : undefined,
    srcSet,
    displayWidth,
    displayHeight,
  };
}
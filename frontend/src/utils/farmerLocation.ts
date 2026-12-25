import {
  searchLocations,
  type GeoLocationOption,
} from '@/services/weatherService';
import type { FarmerProfile } from '@/types/auth';

export function formatFarmerLocation(
  farmer: FarmerProfile | null | undefined
): string {
  if (!farmer) return '';
  return [farmer.village, farmer.district, farmer.state, farmer.country]
    .map((part) => (part ?? '').trim())
    .filter(Boolean)
    .join(', ');
}

export function hasFarmerCoordinates(
  farmer: FarmerProfile | null | undefined
): farmer is FarmerProfile & { latitude: number; longitude: number } {
  return (
    Boolean(farmer) &&
    typeof farmer?.latitude === 'number' &&
    Number.isFinite(farmer.latitude) &&
    typeof farmer?.longitude === 'number' &&
    Number.isFinite(farmer.longitude)
  );
}

export function buildGeoLocationFromFarmer(
  farmer: FarmerProfile | null | undefined
): GeoLocationOption | null {
  if (!hasFarmerCoordinates(farmer)) return null;
  const primaryName =
    farmer.village?.trim() ||
    farmer.district?.trim() ||
    farmer.state?.trim() ||
    'Saved Location';
  const region = [farmer.district?.trim(), farmer.state?.trim()]
    .filter((v, idx, arr) => Boolean(v) && v !== primaryName && arr.indexOf(v) === idx)
    .join(', ');

  return {
    id: `profile-${farmer.id}`,
    name: primaryName,
    latitude: farmer.latitude,
    longitude: farmer.longitude,
    region,
    country: farmer.country?.trim() ?? '',
  };
}

export async function resolveFarmerGeoLocation(
  farmer: FarmerProfile | null | undefined,
  signal?: AbortSignal
): Promise<GeoLocationOption | null> {
  const direct = buildGeoLocationFromFarmer(farmer);
  if (direct) return direct;

  if (!farmer) return null;
  const query = [farmer.village, farmer.district, farmer.state]
    .map((v) => (v ?? '').trim())
    .filter(Boolean)
    .join(', ');
  if (query.length < 2) return null;

  const results = await searchLocations(query, signal);
  return results[0] ?? null;
}

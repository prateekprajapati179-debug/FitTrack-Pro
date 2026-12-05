const KM_TO_MILES = 0.621371;
const KG_TO_LBS = 2.20462;

export function convertDistanceFromKm(km: number, unit: 'km' | 'mi'): number {
  if (unit === 'mi') {
    return km * KM_TO_MILES;
  }
  return km;
}

export function convertDistanceToKm(value: number, unit: 'km' | 'mi'): number {
  if (unit === 'mi') {
    return value / KM_TO_MILES;
  }
  return value;
}

export function formatDistance(km: number, unit: 'km' | 'mi'): string {
  const val = convertDistanceFromKm(km, unit);
  return `${val.toFixed(1)} ${unit}`;
}

export function convertWeightFromKg(kg: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'lbs') {
    return kg * KG_TO_LBS;
  }
  return kg;
}

export function convertWeightToKg(value: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'lbs') {
    return value / KG_TO_LBS;
  }
  return value;
}

export function formatWeight(kg: number, unit: 'kg' | 'lbs'): string {
  const val = convertWeightFromKg(kg, unit);
  return `${Number.isInteger(val) ? val : val.toFixed(1)} ${unit}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function formatTimerClock(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

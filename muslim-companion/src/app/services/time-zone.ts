import tzLookup from '@photostructure/tz-lookup';

/** Time zone at a place, e.g. "Asia/Dhaka". Works offline. */
export function timeZoneAt(lat: number, lng: number): string | undefined {
  try {
    const zone = tzLookup(lat, lng);
    new Intl.DateTimeFormat('en', { timeZone: zone }); // throws if this phone doesn't know the zone
    return zone;
  } catch (e) {
    return undefined;
  }
}

/** The date and time in `zone` at moment `d`, as a Date whose local fields (getHours()…) hold it. */
export function wallClock(d: Date, zone: string): Date {
  const parts: Record<string, number> = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  } as Intl.DateTimeFormatOptions).formatToParts(d).forEach(p => (parts[p.type] = Number(p.value)));
  return new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second, d.getMilliseconds());
}

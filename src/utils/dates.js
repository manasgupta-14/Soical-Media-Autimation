export function makeDateFormatter(timeZone) {
  const date = new Intl.DateTimeFormat(undefined, { timeZone, day: 'numeric', month: 'short', year: 'numeric' });
  const time = new Intl.DateTimeFormat(undefined, { timeZone, hour: 'numeric', minute: '2-digit' });
  const show = (formatter) => (value) => (value ? formatter.format(new Date(value)) : '');
  return {
    timeZone,
    date: show(date),
    time: show(time),
    dateTime: (value) => (value ? `${date.format(new Date(value))}, ${time.format(new Date(value))}` : ''),
  };
}

/** Milliseconds between UTC and a timezone at a given moment. */
function zoneOffset(instant, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(instant).map((p) => [p.type, p.value])
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - Math.floor(instant / 1000) * 1000;
}

/** Midnight of a yyyy-mm-dd day in the given timezone, as a UTC instant. */
export function startOfDay(day, timeZone) {
  const utc = Date.parse(`${day}T00:00:00Z`);
  const guess = utc - zoneOffset(utc, timeZone);
  return new Date(utc - zoneOffset(guess, timeZone)); // second pass settles clock changes
}

export const today = (timeZone) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());

export const shiftDay = (day, amount) => new Date(Date.parse(`${day}T00:00:00Z`) + amount * 86400000).toISOString().slice(0, 10);

/** Turns chosen days into the from / to instants the API expects. Both days are included. */
export const toRange = ({ from, to }, timeZone) => ({
  from: from ? startOfDay(from, timeZone).toISOString() : '',
  to: to ? new Date(startOfDay(shiftDay(to, 1), timeZone) - 1).toISOString() : '',
});

// Browsers still report some zones by names that were retired years ago.
const RENAMED = {
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Europe/Kiev': 'Europe/Kyiv', 'Atlantic/Faeroe': 'Atlantic/Faroe', 'America/Godthab': 'America/Nuuk', 'Pacific/Truk': 'Pacific/Chuuk',
  'Pacific/Ponape': 'Pacific/Pohnpei', 'Pacific/Enderbury': 'Pacific/Kanton', 'Africa/Asmera': 'Africa/Asmara',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires', 'America/Indianapolis': 'America/Indiana/Indianapolis',
};
const modern = (zone) => RENAMED[zone] || zone;

export const browserTimezone = () => modern(Intl.DateTimeFormat().resolvedOptions().timeZone);
export const allTimezones = () => [...new Set([...(Intl.supportedValuesOf?.('timeZone') || []).map(modern), 'UTC'])].sort();

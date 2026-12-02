const TZ = 'America/Los_Angeles';

function pacificParts(now) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return { month: get('month'), day: get('day') };
}

function parseOverride(search) {
  const m = /[?&]date=(\d{4})-(\d{2})-(\d{2})(?:&|$)/.exec(search || '');
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { month: mo, day: d };
}

export function getToday(now = new Date(), search = '') {
  return parseOverride(search) || pacificParts(now);
}

export function unlockedCount(today) {
  if (today.month < 12) return 0;
  if (today.month > 12) return 25;
  return Math.min(today.day, 25);
}

export function doorState(day, today, openedToday) {
  const unlocked = unlockedCount(today);
  const afterCountdown = today.month > 12 || (today.month === 12 && today.day > 25);
  if (afterCountdown || day < unlocked) return 'opened';
  if (day === unlocked) return openedToday ? 'opened' : 'available';
  return 'locked';
}

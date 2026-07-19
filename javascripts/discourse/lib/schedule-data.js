const CACHE_KEY = "mht-schedule-v1";
const TTL_MS = 30 * 60 * 1000;
const ENDPOINT = "/redhawks-schedule.json";

// localStorage throws in Safari private browsing and when quota is exhausted.
// A cache miss is always survivable, so every access is defensive.
function readCache() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return null;
    }
    const { at, events } = JSON.parse(raw);
    if (!at || Date.now() - at > TTL_MS || !Array.isArray(events)) {
      return null;
    }
    return events;
  } catch {
    return null;
  }
}

function writeCache(events) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), events }));
  } catch {
    // Not being able to cache is not worth surfacing.
  }
}

// The stored feed can outlive individual events, so filter again on read.
// Date-only events stay listed for their whole day.
export function upcomingOnly(events, now = Date.now()) {
  return events.filter((event) => {
    const start = Date.parse(event.start_utc);
    if (isNaN(start)) {
      return false;
    }
    const end = Date.parse(event.end_utc) || start;
    const cutoff = event.time_known ? start : end + 24 * 60 * 60 * 1000;
    return cutoff >= now;
  });
}

export async function fetchSchedule() {
  const cached = readCache();
  if (cached) {
    return upcomingOnly(cached);
  }

  const response = await fetch(ENDPOINT, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`schedule request failed: ${response.status}`);
  }

  const payload = await response.json();
  const events = Array.isArray(payload?.events) ? payload.events : [];
  writeCache(events);
  return upcomingOnly(events);
}

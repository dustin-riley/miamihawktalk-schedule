import { i18n } from "discourse-i18n";
import { themePrefix } from "virtual:theme";

// Sidebar rows are roughly 200px wide, so long sport names must be shortened
// or they wrap. This map is not exhaustive on purpose: the July feed contains
// no basketball at all because those schedules are published later, so unknown
// sports must degrade to a readable uppercase label rather than break.
const SPORT_LABELS = {
  Football: "FOOTBALL",
  Hockey: "HOCKEY",
  "Men's Basketball": "M BASKETBALL",
  "Women's Basketball": "W BASKETBALL",
  "Men's Soccer": "M SOCCER",
  "Women's Soccer": "W SOCCER",
  "Men's Golf": "M GOLF",
  "Women's Golf": "W GOLF",
  "Women's Volleyball": "VOLLEYBALL",
  Baseball: "BASEBALL",
  Softball: "SOFTBALL",
};

export function sportLabel(sport) {
  return SPORT_LABELS[sport] ?? (sport ?? "").toUpperCase();
}

export function prefixFor(event) {
  return event.home_away === "away"
    ? i18n(themePrefix("away_prefix"))
    : i18n(themePrefix("home_prefix"));
}

// Formats the calendar date carried in an ISO string WITHOUT converting it.
// Used for events with no announced time: converting a presumed midnight
// would render 2026-08-29 as "Aug 28" for every viewer in the US.
function calendarDate(iso) {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function localDate(date) {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function localTime(date) {
  return date
    .toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    .replace(/\s?([AP])M/i, (_, meridiem) => meridiem.toLowerCase());
}

export function formatWhen(event) {
  const multiDay = (event.days ?? 1) > 1;

  if (!event.time_known) {
    const start = calendarDate(event.start_utc);
    if (multiDay) {
      return `${start}–${calendarDate(event.end_utc)}`;
    }
    return `${start}, ${i18n(themePrefix("tba"))}`;
  }

  const start = new Date(event.start_utc);
  if (multiDay) {
    return `${localDate(start)}–${localDate(new Date(event.end_utc))}`;
  }
  return `${localDate(start)}, ${localTime(start)}`;
}

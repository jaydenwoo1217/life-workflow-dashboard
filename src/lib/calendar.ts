import { requireIdentity } from "../../cursor/identity";
import { CALENDAR_COLORS } from "./calendar-seed";
import { listCalendarEvents } from "./store";
import type { CalendarEvent, CalendarPayload } from "./types";

const TIME_ZONE = "Australia/Sydney";

type GoogleListItem = {
  id?: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
};

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) return null;

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string };
  return json.access_token ?? null;
}

async function listGoogleEvents(
  accessToken: string,
  calendarId: string,
  calendarName: string,
  timeMin: string,
  timeMax: string,
): Promise<CalendarEvent[]> {
  const url = new URL(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
  );
  url.searchParams.set("timeMin", timeMin);
  url.searchParams.set("timeMax", timeMax);
  url.searchParams.set("singleEvents", "true");
  url.searchParams.set("orderBy", "startTime");
  url.searchParams.set("maxResults", "250");
  url.searchParams.set("timeZone", TIME_ZONE);

  const res = await fetch(url, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { items?: GoogleListItem[] };
  return (json.items ?? []).map((item) => {
    const start = item.start?.dateTime ?? item.start?.date ?? "";
    const end = item.end?.dateTime ?? item.end?.date ?? "";
    return {
      id: item.id ?? `${calendarId}-${start}`,
      title: item.summary ?? "(no title)",
      start,
      end,
      allDay: Boolean(item.start?.date && !item.start?.dateTime),
      location: item.location,
      calendar: calendarName,
      description: item.description,
    };
  });
}

const GOOGLE_CALENDARS: { id: string; name: string }[] = [
  { id: "primary", name: "TIMESLOTTING" },
];

export async function getCalendarPayload(
  request: Request,
  rangeDays = 7,
  startIso?: string,
): Promise<CalendarPayload | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const start = startIso
    ? new Date(startIso)
    : new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE })}T00:00:00+11:00`);
  const end = new Date(start.getTime() + rangeDays * 24 * 60 * 60 * 1000);

  const accessToken = await getAccessToken();
  if (accessToken) {
    const batches = await Promise.all(
      GOOGLE_CALENDARS.map((cal) =>
        listGoogleEvents(
          accessToken,
          cal.id,
          cal.name,
          start.toISOString(),
          end.toISOString(),
        ),
      ),
    );
    const events = batches.flat().sort((a, b) => a.start.localeCompare(b.start));
    if (events.length > 0) {
      return {
        source: "google",
        timeZone: TIME_ZONE,
        events,
        calendars: Object.keys(CALENDAR_COLORS),
      };
    }
  }

  const events = await listCalendarEvents(
    identity.sub,
    start.toISOString(),
    end.toISOString(),
  );
  return {
    source: "saved",
    timeZone: TIME_ZONE,
    events,
    calendars: Object.keys(CALENDAR_COLORS),
  };
}

import { sampleCalendarEvents } from "./seed-data";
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

async function listCalendarEvents(
  accessToken: string,
  calendarId: string,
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
  url.searchParams.set("maxResults", "100");
  url.searchParams.set("timeZone", TIME_ZONE);

  const res = await fetch(url, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { items?: GoogleListItem[] };
  const calendarName =
    calendarId === "primary" ? "TIMESLOTTING" : calendarId.split("@")[0] ?? calendarId;

  return (json.items ?? []).map((item) => {
    const start = item.start?.dateTime ?? item.start?.date ?? "";
    const end = item.end?.dateTime ?? item.end?.date ?? "";
    return {
      id: item.id ?? `${calendarId}-${start}-${item.summary ?? "event"}`,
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

export async function getCalendarPayload(rangeDays = 7): Promise<CalendarPayload> {
  const now = new Date();
  const timeMin = new Date(now);
  timeMin.setHours(0, 0, 0, 0);
  const timeMax = new Date(timeMin);
  timeMax.setDate(timeMax.getDate() + rangeDays);

  const accessToken = await getAccessToken();
  if (accessToken) {
    const calendarIds = ["primary"];
    const batches = await Promise.all(
      calendarIds.map((id) =>
        listCalendarEvents(
          accessToken,
          id,
          timeMin.toISOString(),
          timeMax.toISOString(),
        ),
      ),
    );
    const events = batches.flat().sort((a, b) => a.start.localeCompare(b.start));
    if (events.length > 0) {
      return {
        source: "google",
        timeZone: TIME_ZONE,
        events,
        calendars: ["primary"],
      };
    }
  }

  return {
    source: "sample",
    timeZone: TIME_ZONE,
    events: sampleCalendarEvents(),
    calendars: ["TIMESLOTTING", "GYM", "Events", "EXAMS"],
    message:
      "Showing your saved Sydney schedule. Add Google Calendar secrets for live sync.",
  };
}

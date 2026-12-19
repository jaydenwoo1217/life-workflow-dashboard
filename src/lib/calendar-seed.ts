import type { CalendarEvent } from "./types";

const TZ = "+11:00";

function at(day: string, hm: string) {
  return `${day}T${hm}:00${TZ}`;
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00${TZ}`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekday(day: string) {
  return new Date(`${day}T12:00:00${TZ}`).getUTCDay();
}

function ev(
  id: string,
  title: string,
  day: string,
  start: string,
  end: string,
  calendar: string,
  location?: string,
): CalendarEvent {
  return {
    id,
    title,
    start: at(day, start),
    end: at(day, end),
    allDay: false,
    location,
    calendar,
  };
}

/** Saved snapshot of Jayden's calendars, expanded across summer. */
export function seedCalendarEvents(): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  const start = "2026-12-14";
  for (let i = 0; i < 56; i++) {
    const day = addDays(start, i);
    const wd = weekday(day);
    out.push(ev(`sleep-${day}`, "Sleep", day, "00:00", "07:00", "TIMESLOTTING"));
    out.push(
      ev(`ready-${day}`, "Get ready", day, "07:00", "07:30", "TIMESLOTTING"),
    );
    out.push(ev(`wind-${day}`, "Wind down", day, "22:00", "23:00", "TIMESLOTTING"));
    if (wd === 0) {
      out.push(
        ev(`plan-${day}`, "Plan next week", day, "21:00", "21:45", "TIMESLOTTING"),
      );
      out.push(
        ev(
          `wrong-${day}`,
          "Wrong questions + 3U scanning",
          day,
          "09:00",
          "10:00",
          "Weekly",
        ),
      );
      out.push(
        ev(`gym-l-${day}`, "Lower body gym", day, "11:00", "12:30", "GYM"),
      );
    }
    if (wd === 1) {
      out.push(
        ev(`prefect-${day}`, "Prefect meeting", day, "12:45", "13:30", "Weekly"),
      );
      out.push(
        ev(
          `nsb-eng-${day}`,
          "English school tutoring",
          day,
          "15:15",
          "16:15",
          "tutoring lessons",
        ),
      );
      out.push(
        ev(
          `arc-eng-${day}`,
          "ARC English tutoring",
          day,
          "18:30",
          "20:30",
          "tutoring lessons",
          "Chatswood",
        ),
      );
    }
    if (wd === 2) {
      out.push(
        ev(`gym-u-${day}`, "Upper A gym", day, "14:00", "15:30", "GYM"),
      );
      out.push(
        ev(`bus-f-${day}`, "Bus duty", day, "14:30", "15:00", "Weekly"),
      );
      out.push(
        ev(`3u-tut-${day}`, "3U tutoring", day, "16:00", "18:00", "tutoring lessons"),
      );
    }
    if (wd === 3) {
      out.push(
        ev(
          `4u-cx-${day}`,
          "4U complex tutorial",
          day,
          "15:00",
          "16:00",
          "tutoring lessons",
        ),
      );
      out.push(
        ev(
          `phys-tut-${day}`,
          "Physics tutoring",
          day,
          "16:00",
          "18:00",
          "tutoring lessons",
        ),
      );
      out.push(
        ev(
          `phys-tut2-${day}`,
          "Physics tutorial",
          day,
          "18:00",
          "19:00",
          "tutoring lessons",
        ),
      );
    }
    if (wd === 4) {
      out.push(
        ev(
          `ally-${day}`,
          "Study with Ally",
          day,
          "15:00",
          "20:00",
          "Weekly",
        ),
      );
    }
    if (wd === 5) {
      out.push(
        ev(`bus-t-${day}`, "Bus duty", day, "15:15", "15:45", "Weekly"),
      );
    }
    if (wd === 6) {
      out.push(
        ev(`4u-sat-${day}`, "4U tutoring", day, "13:00", "14:45", "tutoring lessons"),
      );
      out.push(
        ev(
          `work-zt-${day}`,
          "Tutoring · Maths + Thinking Skills",
          day,
          "09:00",
          "12:00",
          "WORK",
        ),
      );
      out.push(
        ev(
          `work-w-${day}`,
          "Tutoring session",
          day,
          "18:30",
          "20:30",
          "WORK",
        ),
      );
    }
  }

  const school: CalendarEvent[] = [
    ev("s15-ex1", "English Extension 1", "2026-12-15", "08:00", "08:50", "TIMESLOTTING", "B3"),
    ev("s15-leg", "Legal Studies", "2026-12-15", "08:50", "09:45", "TIMESLOTTING", "C3"),
    ev("s15-phy", "Physics", "2026-12-15", "10:50", "11:35", "TIMESLOTTING", "LA7"),
    ev("s15-eng", "English Advanced", "2026-12-15", "11:35", "12:20", "TIMESLOTTING", "B2"),
    ev("s15-4u", "Mathematics Extension 2", "2026-12-15", "13:00", "13:45", "TIMESLOTTING", "B11"),
    ev("s15-4ub", "Mathematics Extension 2", "2026-12-15", "13:45", "14:30", "TIMESLOTTING", "B11"),
    ev("s16-eng", "English Advanced", "2026-12-16", "08:50", "09:45", "TIMESLOTTING", "B2"),
    ev("s16-4u", "Mathematics Extension 2", "2026-12-16", "10:55", "11:45", "TIMESLOTTING", "B11"),
    ev("s16-tt", "Table tennis", "2026-12-16", "12:30", "14:30", "TIMESLOTTING"),
    ev("s17-ex1", "English Extension 1", "2026-12-17", "08:00", "08:50", "TIMESLOTTING", "B3"),
    ev("s17-eng", "English Advanced", "2026-12-17", "08:50", "09:45", "TIMESLOTTING", "B2"),
    ev("s17-leg", "Legal Studies", "2026-12-17", "09:45", "10:40", "TIMESLOTTING", "C3"),
    ev("s17-4ua", "Mathematics Extension 2", "2026-12-17", "11:00", "11:55", "TIMESLOTTING", "B11"),
    ev("s17-4ub", "Mathematics Extension 2", "2026-12-17", "11:55", "12:50", "TIMESLOTTING", "B11"),
    ev("s17-phy", "Physics", "2026-12-17", "13:30", "14:25", "TIMESLOTTING", "LA7"),
    ev("movie", "Avengers: Doomsday", "2026-12-17", "18:45", "21:36", "TIMESLOTTING", "George Street"),
    ev("bowl", "Pancakes & bowling", "2026-12-19", "12:00", "16:00", "TIMESLOTTING", "Darling Square"),
    {
      id: "laser",
      title: "Laser tag & bowling",
      start: "2026-12-19T00:00:00+11:00",
      end: "2026-12-20T00:00:00+11:00",
      allDay: true,
      calendar: "Events",
      description: "Meet Central 1pm · Strike 2pm",
    },
  ];

  const exams: CalendarEvent[] = [
    ev("ex-eng", "English Advanced exam", "2026-12-02", "09:00", "10:25", "EXAMS", "Hall"),
    ev("ex-3u", "Maths Extension 1 exam", "2026-12-03", "09:00", "10:30", "EXAMS", "Hall"),
    ev("ex-ee1", "English Extension 1 exam", "2026-12-04", "09:00", "09:50", "EXAMS", "Online"),
    ev("ex-prac", "Physics prac exam", "2026-12-04", "11:35", "14:05", "EXAMS", "Labs"),
    ev("ex-4u", "Maths Extension 2 exam", "2026-12-07", "09:00", "10:15", "EXAMS", "Hall"),
    ev("ex-adv", "Maths Advanced exam", "2026-12-09", "09:30", "10:35", "EXAMS", "Hall"),
    ev("ex-leg", "Legal Studies exam", "2026-12-11", "09:00", "09:45", "EXAMS", "Hall"),
  ];

  return [...out, ...school, ...exams];
}

export const CALENDAR_COLORS: Record<string, string> = {
  TIMESLOTTING: "#039be5",
  GYM: "#f4511e",
  EXAMS: "#d50000",
  "tutoring lessons": "#8e24aa",
  WORK: "#0b8043",
  Events: "#e67c73",
  Weekly: "#3f51b5",
};

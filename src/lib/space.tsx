"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CalendarEvent, Goal, PageDoc } from "./types";

export type Space = "academics" | "personal";

const KEY = "orbit-space";

const ACADEMIC_CALENDARS = new Set([
  "EXAMS",
  "tutoring lessons",
  "TIMESLOTTING",
]);

const PERSONAL_CALENDARS = new Set(["GYM", "Events", "WORK", "Weekly"]);

const ACADEMIC_CATEGORIES = new Set([
  "Legal Studies",
  "Mathematics Extension 2",
  "Mathematics Extension 1",
  "English",
  "Physics",
]);

const SpaceContext = createContext<{
  space: Space;
  setSpace: (space: Space) => void;
}>({ space: "academics", setSpace: () => undefined });

export function SpaceProvider({ children }: { children: React.ReactNode }) {
  const [space, setSpaceState] = useState<Space>("academics");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "personal" || saved === "academics") setSpaceState(saved);
  }, []);

  const value = useMemo(
    () => ({
      space,
      setSpace: (next: Space) => {
        setSpaceState(next);
        window.localStorage.setItem(KEY, next);
      },
    }),
    [space],
  );

  return <SpaceContext.Provider value={value}>{children}</SpaceContext.Provider>;
}

export function useSpace() {
  return useContext(SpaceContext);
}

export function eventInSpace(event: CalendarEvent, space: Space) {
  if (space === "personal") {
    if (PERSONAL_CALENDARS.has(event.calendar)) return true;
    if (event.calendar !== "TIMESLOTTING") return false;
    return /sleep|get ready|wind down|plan next week|pancake|avenger|bowling|table tennis|laser/i.test(
      event.title,
    );
  }
  if (!ACADEMIC_CALENDARS.has(event.calendar)) return false;
  if (event.calendar === "TIMESLOTTING") {
    return !/sleep|get ready|wind down|plan next week|pancake|avenger|bowling|table tennis/i.test(
      event.title,
    );
  }
  return true;
}

export function goalInSpace(goal: Goal, space: Space) {
  const academic = ACADEMIC_CATEGORIES.has(goal.category);
  return space === "academics" ? academic : !academic;
}

export function pageInSpace(page: PageDoc, space: Space) {
  if (space === "academics") return Boolean(page.subject);
  return !page.subject;
}

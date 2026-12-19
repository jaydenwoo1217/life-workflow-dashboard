import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SEED_SUMMER_GOALS,
  goalProgress,
  isGoalComplete,
  mergeSummerGoals,
  parseSummerGoals,
  seedSummerGoals,
} from "./summer-goals.ts";

const ACADEMIC_TITLES = [
  "Finish reading The Prince (Tim Parks trans.)",
  "Clear 10+ 3U Error Questions",
  "Complete 4U Complex Numbers & Proofs sets",
  "Physics Mod 5–7 mastery",
  "Legal Studies Crime Core + World Order notes",
  "SAT prep for Sat 6 March 2027",
  "Duke of Ed Gold completion",
  "Uni applications & essays prep",
];

const PERSONAL_TITLES = [
  "Build out Gradient HSC maths site",
  "Build Personal Website",
  "Fully launch Apex Speaking website",
  "Start NSB AI Hackathon",
  "Gym targets (60kg, sub-22 min 5k)",
  "Holiday savings/income target",
  "P plates",
];

describe("summer goals seed", () => {
  it("includes every academics and personal summer goal", () => {
    const academics = SEED_SUMMER_GOALS.filter((g) => g.space === "academics").map(
      (g) => g.title,
    );
    const personal = SEED_SUMMER_GOALS.filter((g) => g.space === "personal").map(
      (g) => g.title,
    );
    assert.deepEqual(academics, ACADEMIC_TITLES);
    assert.deepEqual(personal, PERSONAL_TITLES);
  });

  it("keeps SAT on 6 March 2027", () => {
    const sat = SEED_SUMMER_GOALS.find((g) => g.id === "acad-sat");
    assert.equal(sat?.deadline, "2027-03-06");
  });
});

describe("summer goals persistence", () => {
  it("falls back to seed data for empty or invalid storage", () => {
    assert.equal(parseSummerGoals(null).length, SEED_SUMMER_GOALS.length);
    assert.equal(parseSummerGoals("not-json").length, SEED_SUMMER_GOALS.length);
  });

  it("keeps local edits and restores missing seed goals", () => {
    const saved = seedSummerGoals();
    saved[0] = { ...saved[0]!, title: "Edited Prince", done: true };
    const merged = mergeSummerGoals(saved.slice(0, 1));
    assert.equal(merged[0]?.title, "Edited Prince");
    assert.equal(merged[0]?.done, true);
    assert.equal(merged.length, SEED_SUMMER_GOALS.length);
  });
});

describe("summer goals progress", () => {
  it("counts 3U error questions toward the 10+ target", () => {
    const goal = seedSummerGoals().find((g) => g.id === "acad-3u-errors")!;
    assert.equal(goalProgress({ ...goal, current: 4 }), 40);
    assert.equal(isGoalComplete({ ...goal, current: 10 }), true);
  });

  it("treats finished steps as complete", () => {
    const goal = seedSummerGoals().find((g) => g.id === "pers-gym")!;
    const done = {
      ...goal,
      steps: goal.steps.map((step) => ({ ...step, done: true })),
    };
    assert.equal(isGoalComplete(done), true);
    assert.equal(goalProgress(done), 100);
  });
});

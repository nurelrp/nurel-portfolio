import { describe, expect, it } from "vitest";
import { anchorOf, locate, planShow, restAt, TURN } from "./show";

const plan = planShow([0, 2, 1, 3, 0]);

describe("planShow", () => {
  it("puts the stages one after another with a turn between them", () => {
    plan.starts.slice(1).forEach((start, i) => expect(start).toBeCloseTo(plan.starts[i] + plan.holds[i] + TURN));
    expect(plan.total).toBeCloseTo(plan.starts[4] + plan.holds[4]);
  });
});

describe("locate", () => {
  it("starts at the first stage and ends at the last one", () => {
    expect(locate(plan, 0)).toEqual({ stage: 0, turn: 0, beat: 0 });
    expect(locate(plan, plan.total)).toEqual({ stage: 4, turn: 0, beat: 0 });
  });

  it("never leaves the plan", () => {
    expect(locate(plan, -1).stage).toBe(0);
    expect(locate(plan, 99)).toEqual({ stage: 4, turn: 0, beat: 0 });
  });

  it("shows every screen of a project before the phone turns", () => {
    const { stage, turn, beat } = locate(plan, plan.starts[3] + plan.holds[3]);
    expect(stage).toBe(3);
    expect(turn).toBeCloseTo(0);
    expect(beat).toBeCloseTo(2);
  });

  it("is halfway through the turn between two stages", () => {
    expect(locate(plan, plan.starts[2] - TURN / 2).turn).toBeCloseTo(0.5);
  });
});

describe("anchorOf", () => {
  it("lands on a still stage with its first screen", () => {
    [1, 2, 3].forEach((stage) => expect(locate(plan, anchorOf(plan, stage))).toEqual({ stage, turn: 0, beat: 0 }));
  });
});

describe("restAt", () => {
  const middle = plan.starts[2] - TURN / 2;

  it("goes on in the direction of the reader when a turn is not finished", () => {
    expect(restAt(plan, middle, 1)).toBe(anchorOf(plan, 2));
    expect(locate(plan, restAt(plan, middle, -1))).toMatchObject({ stage: 1, turn: 0 });
  });

  it("goes back after a move that was too small", () => {
    const start = anchorOf(plan, 2);
    expect(restAt(plan, start + 0.02, 1)).toBe(start);
    expect(restAt(plan, start - 0.02, -1)).toBe(start);
  });

  it("stays where a screen already stands still", () => {
    for (let position = 0; position <= plan.total; position += 0.05) {
      const rest = restAt(plan, position, 1);
      expect(restAt(plan, rest, 1)).toBe(rest);
      expect(restAt(plan, rest, -1)).toBe(rest);
      const { turn, beat } = locate(plan, rest);
      expect(turn).toBe(0);
      expect(beat).toBeCloseTo(Math.round(beat));
    }
  });

  it("never leaves the plan", () => {
    expect(restAt(plan, -1, -1)).toBe(0);
    expect(restAt(plan, 99, 1)).toBe(plan.total);
  });
});

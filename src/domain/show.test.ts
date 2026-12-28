import { describe, expect, it } from "vitest";
import { DECK, firstStopOf, PAUSE, restAt, stopsOf, turnAt } from "./show";

const stops = stopsOf([0, 2, 1, 3, 0]);

describe("stopsOf", () => {
  it("has a stop for every screen, in the order of reading", () => {
    expect(stops.map(({ stage, beat }) => `${stage}.${beat}`)).toEqual(["0.0", "1.0", "1.1", "2.0", "3.0", "3.1", "3.2", "4.0"]);
  });

  it("brings something new with every step", () => {
    expect(new Set(stops.map((stop) => JSON.stringify(stop))).size).toBe(stops.length);
  });
});

describe("firstStopOf", () => {
  it("opens a project with its first screen", () => {
    [0, 1, 2, 3, 4].forEach((stage) => expect(stops[firstStopOf(stops, stage)]).toEqual({ stage, beat: 0 }));
  });

  it("falls back to the beginning when there is no such stage", () => {
    expect(firstStopOf(stops, 9)).toBe(0);
  });
});

describe("turnAt", () => {
  it("goes from the name to the projects and stays there", () => {
    expect(turnAt(0)).toBe(0);
    expect(turnAt(PAUSE)).toBe(0);
    expect(turnAt((PAUSE + DECK) / 2)).toBeCloseTo(0.5);
    expect(turnAt(DECK)).toBe(1);
    expect(turnAt(99)).toBe(1);
  });
});

describe("restAt", () => {
  it("goes on in the direction of the reader when the way is not finished", () => {
    expect(restAt(DECK / 2, 1)).toBe(DECK);
    expect(restAt(DECK / 2, -1)).toBe(0);
  });

  it("goes back after a move that was too small", () => {
    expect(restAt(0.03, 1)).toBe(0);
    expect(restAt(DECK - 0.03, -1)).toBe(DECK);
  });

  it("does not hold the reader anywhere else", () => {
    [0, DECK, DECK + 0.2, 7].forEach((position) => {
      expect(restAt(position, 1)).toBe(position);
      expect(restAt(position, -1)).toBe(position);
    });
  });
});

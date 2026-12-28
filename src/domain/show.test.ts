import { describe, expect, it } from "vitest";
import { firstStopOf, placeOf, restAt, stopAt, stopsOf } from "./show";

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

describe("stopAt", () => {
  it("sees every stop at its own place, also when the browser rounds the scroll", () => {
    stops.forEach((_, stop) => {
      expect(stopAt(placeOf(stop), stops.length)).toBe(stop);
      expect(stopAt(placeOf(stop) + 0.001, stops.length)).toBe(stop);
      expect(stopAt(placeOf(stop) - 0.001, stops.length)).toBe(stop);
    });
  });

  it("only goes forward and never leaves the show", () => {
    let before = 0;
    for (let position = -1; position < 20; position += 0.03) {
      const now = stopAt(position, stops.length);
      expect(now).toBeGreaterThanOrEqual(before);
      before = now;
    }
    expect(before).toBe(stops.length - 1);
  });
});

describe("restAt", () => {
  const rest = (position: number, direction: number) => restAt(position, direction, stops.length);

  it("goes on in the direction of the reader when the way is not finished", () => {
    for (let stop = 1; stop < stops.length; stop++) {
      const middle = (placeOf(stop - 1) + placeOf(stop)) / 2;
      expect(rest(middle, 1)).toBeCloseTo(placeOf(stop));
      expect(rest(middle, -1)).toBeCloseTo(placeOf(stop - 1));
    }
  });

  it("goes back after a move that was too small", () => {
    expect(rest(placeOf(3) + 0.03, 1)).toBeCloseTo(placeOf(3));
    expect(rest(placeOf(3) - 0.03, -1)).toBeCloseTo(placeOf(3));
  });

  it("stays where a screen is seen in full", () => {
    stops.forEach((_, stop) => [1, -1].forEach((direction) => expect(rest(placeOf(stop), direction)).toBeCloseTo(placeOf(stop))));
  });

  it("does not hold the reader after the show", () => {
    const after = placeOf(stops.length - 1) + 0.4;
    expect(rest(after, 1)).toBe(after);
    expect(rest(after, -1)).toBe(after);
  });
});

import { describe, expect, it } from "vitest";
import { pageAfter, pageAtRest } from "./pages";

const pages = [1000, 1700, 2400];

describe("pageAfter", () => {
  it("leads to the very next card", () => {
    expect(pageAfter(pages, 1000, 1)).toBe(1700);
    expect(pageAfter(pages, 1700, -1)).toBe(1000);
    expect(pageAfter(pages, 1300, 1)).toBe(1700);
    expect(pageAfter(pages, 1300, -1)).toBe(1000);
  });
  it("counts a card as reached when the browser has rounded the scroll", () => {
    expect(pageAfter(pages, 1699, 1)).toBe(2400);
    expect(pageAfter(pages, 1701, -1)).toBe(1000);
  });
  it("has nothing outside the cards", () => {
    expect(pageAfter(pages, 2400, 1)).toBeUndefined();
    expect(pageAfter(pages, 1000, -1)).toBeUndefined();
  });
});

describe("pageAtRest", () => {
  it("finishes the way in the direction of the reader", () => {
    expect(pageAtRest(pages, 1100, 1)).toBe(1700);
    expect(pageAtRest(pages, 1600, -1)).toBe(1000);
  });
  it("goes back after a move that was too small", () => {
    expect(pageAtRest(pages, 1040, 1)).toBe(1000);
    expect(pageAtRest(pages, 1660, -1)).toBe(1700);
  });
  it("leaves the reader alone outside the cards and without them", () => {
    for (const y of [0, 990, 2400, 3000]) expect(pageAtRest(pages, y, 1)).toBe(y);
    expect(pageAtRest([], 500, 1)).toBe(500);
  });
});

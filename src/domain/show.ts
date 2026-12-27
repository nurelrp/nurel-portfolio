/**
 * Scroll plan of the first page, measured in screen heights.
 * A stage stands still while its beats (screens of one project) change, then the phone turns to the next stage.
 */
export const TURN = 0.8;

export type ShowPlan = { starts: number[]; holds: number[]; beats: number[]; total: number };
export type ShowPosition = { stage: number; turn: number; beat: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** `beats` holds the number of screens of every stage; 0 is a stage without a project. */
export function planShow(beats: number[]): ShowPlan {
  const holds = beats.map((count) => (count ? 0.3 + (count - 1) * 0.5 : 0.2));
  const starts: number[] = [];
  let at = 0;
  for (const hold of holds) {
    starts.push(at);
    at += hold + TURN;
  }
  return { starts, holds, beats, total: at - TURN };
}

/** Where a link to the stage should land. */
export function anchorOf(plan: ShowPlan, stage: number): number {
  if (stage === 0) return 0;
  return plan.starts[stage] + (stage === plan.starts.length - 1 ? plan.holds[stage] : 0.06);
}

export function locate(plan: ShowPlan, position: number): ShowPosition {
  const last = plan.starts.length - 1;
  let stage = last;
  while (stage > 0 && position < plan.starts[stage]) stage--;
  const inside = position - plan.starts[stage];
  const count = plan.beats[stage];
  return {
    stage,
    turn: stage === last ? 0 : clamp((inside - plan.holds[stage]) / TURN),
    beat: count > 1 ? clamp((inside - 0.15) / (plan.holds[stage] - 0.3)) * (count - 1) : 0,
  };
}

/**
 * Scroll plan of the first page, measured in screen heights.
 * A stage stands still while its beats (screens of one project) change, then the phone turns to the next stage.
 */
export const TURN = 0.75;

/** Scroll before the first and after the last screen of a project. */
const REST = 0.08;

export type ShowPlan = { starts: number[]; holds: number[]; beats: number[]; total: number };
export type ShowPosition = { stage: number; turn: number; beat: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** `beats` holds the number of screens of every stage; 0 is a stage without a project. */
export function planShow(beats: number[]): ShowPlan {
  const holds = beats.map((count) => (count ? 2 * REST + (count - 1) * 0.36 : 0.1));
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

/** All places where a screen stands still and is seen in full. */
function restsOf(plan: ShowPlan): number[] {
  return plan.starts.flatMap((start, stage) => {
    const step = (plan.holds[stage] - 2 * REST) / (plan.beats[stage] - 1);
    return Array.from({ length: Math.max(1, plan.beats[stage]) }, (_, beat) => (beat ? start + REST + beat * step : anchorOf(plan, stage)));
  });
}

/** This part of the way is enough to go on to the next screen; less is an accident. */
const ENOUGH = 0.12;

/** Where the show comes to rest when the reader stops at `position`, so that it never stays between two screens. */
export function restAt(plan: ShowPlan, position: number, direction: number): number {
  const rests = restsOf(plan);
  const after = rests.findIndex((rest) => rest >= position);
  if (after === -1) return plan.total;
  if (after === 0) return rests[0];
  const from = rests[after - 1], to = rests[after];
  const part = (position - from) / (to - from);
  if (direction > 0) return part > ENOUGH ? to : from;
  return part < 1 - ENOUGH ? from : to;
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
    beat: count > 1 ? clamp((inside - REST) / (plan.holds[stage] - 2 * REST)) * (count - 1) : 0,
  };
}

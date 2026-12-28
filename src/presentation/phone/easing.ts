export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, part: number) => from + (to - from) * part;
/** Slow start and slow end, without a rush in the middle. */
export const soft = (part: number) => (1 - Math.cos(Math.PI * part)) / 2;
/** The part whose `soft` is this value. */
export const unsoft = (value: number) => Math.acos(1 - 2 * value) / Math.PI;
/** Like `soft`, but it moves from the very first step of the wheel. */
export const eager = (part: number) => mix(part, soft(part), 0.6);
export const outExpo = (part: number) => (part >= 1 ? 1 : 1 - 2 ** (-10 * part));

/** A value that follows its goal like a weight on a soft spring: no jerks when the wheel moves in steps. */
export class Follower {
  speed = 0;
  constructor(public value: number, private stiffness: number) {}
  jump(value: number) {
    this.value = value;
    this.speed = 0;
  }
  /** Starts at once and stops softly, however slow the finger was. It never swings over the goal. */
  launch(goal: number, speed: number) {
    const gap = goal - this.value;
    const most = this.stiffness * Math.abs(gap);
    this.speed = Math.sign(gap) * clamp(speed * Math.sign(gap), most * 0.8, most);
  }
  step(goal: number, seconds: number) {
    const w = this.stiffness;
    const gap = this.value - goal;
    const push = (this.speed + w * gap) * seconds;
    const fade = Math.exp(-w * seconds);
    this.speed = (this.speed - w * push) * fade;
    this.value = goal + (gap + push) * fade;
    if (Math.abs(this.value - goal) < 0.0003 && Math.abs(this.speed) < 0.002) {
      this.value = goal;
      this.speed = 0;
    }
    return this.value;
  }
}

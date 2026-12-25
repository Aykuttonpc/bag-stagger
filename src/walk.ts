/** One walk home: a person tips like a broom on a palm, and the finger pushes back. */
export const DOOR = 25, STEP = 5, FALL = 0.66, SCARY = 0.46, MOST = 12, GRAB = 3.2, WARN = 0.65;
export type Thrown = 'ball' | 'bird' | 'cat';
export type Shove = { side: number; in: number; power: number; what: Thrown };
export type Walk = {
  t: number; at: number; tilt: number; turn: number; want: number; bags: number; pot: number; bank: number; doors: number; paid: number;
  offer: number; missed: number; shove: Shove | null; next: number; first: boolean; down: boolean; near: number; saves: number;
};
export type Beat = { is: 'coin' | 'door' | 'shove' | 'warn' | 'missed' | 'fall' | 'save'; n: number };

export const newWalk = (first: boolean): Walk => ({ t: 0, at: 0, tilt: 0, turn: 0, want: 0, bags: 2, pot: 0, bank: 0, doors: 0, paid: 0, offer: first ? 14 : 9, missed: 0, shove: null, next: first ? 3.4 : 2.2, first, down: false, near: 0, saves: 0 });
export const speed = (w: Walk) => Math.min(4, 2 + w.at * 0.012);
/** Extra bags are worth more and weigh more. */
export const times = (bags: number) => 1 + (bags - 2) * 0.5;
const pull = (w: Walk) => Math.min(9.5, 1.7 + 0.017 * w.at + 0.34 * (w.bags - 2)) * (w.first && w.at < 25 ? 0.55 : 1);

export function step(w: Walk, dt: number, rand: () => number): Beat[] {
  const out: Beat[] = [];
  if (w.down) return out;
  w.t += dt; w.at += speed(w) * dt;
  if (w.shove) {
    w.shove.in -= dt;
    if (w.shove.in <= 0) { w.turn += w.shove.side * w.shove.power; out.push({ is: 'shove', n: w.shove.side }); w.shove = null; w.next = w.t + Math.max(0.75, 1.9 - w.at * 0.007) + rand() * 1.1; }
  } else if (w.t >= w.next) {
    w.shove = { side: rand() < 0.5 ? -1 : 1, in: WARN, power: (0.42 + Math.min(1.1, w.at * 0.009) + rand() * 0.3) * (w.first && w.at < 25 ? 0.7 : 1), what: (['ball', 'bird', 'cat'] as const)[Math.floor(rand() * 3)] };
    out.push({ is: 'warn', n: w.shove.side });
  }
  w.turn += (pull(w) * Math.sin(w.tilt) + 7 * w.want - 1.2 * w.turn) * dt;
  w.tilt += w.turn * dt;
  const lean = Math.abs(w.tilt);
  if (lean > SCARY) w.near = Math.max(w.near, lean);
  else if (w.near && lean < 0.2) { out.push({ is: 'save', n: w.near }); w.near = 0; w.saves++; }
  if (lean > FALL) { w.down = true; out.push({ is: 'fall', n: Math.sign(w.tilt) }); return out; }
  const steps = Math.floor(w.at / STEP);
  while (w.paid < steps) { w.paid++; w.pot += times(w.bags); out.push({ is: 'coin', n: times(w.bags) }); }
  if (w.at >= (w.doors + 1) * DOOR) { w.doors++; const won = Math.round(w.pot) + 5; w.bank += won; w.pot = 0; out.push({ is: 'door', n: won }); }
  if (w.at > w.offer + 0.6) { w.missed++; out.push({ is: 'missed', n: w.missed }); w.offer = after(w); }
  return out;
}
const after = (w: Walk) => (w.bags >= MOST ? Infinity : w.at + 13);
export const canGrab = (w: Walk) => !w.down && w.bags < MOST && w.offer - w.at < GRAB && w.offer - w.at > -0.6;
/** The new bag goes to the lighter side and tips the walker towards it. */
export function grab(w: Walk) {
  if (!canGrab(w)) return 0;
  const side = w.bags % 2 ? 1 : -1;
  w.bags++; w.turn += side * 0.35; w.offer = after(w);
  return side;
}

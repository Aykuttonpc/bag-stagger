import { chase, closest, noToday, onCard, wantOf, CARD, type Badge, type Want } from './climb.ts';
import { dayOf } from './days.ts';
import type { Save } from './save.ts';
import type { Walk } from './walk.ts';

export const BADGES: readonly Badge<Save>[] = [
  { id: 'far', name: 'Long Haul', what: (n) => `Walk ${n.toLocaleString('en-US')} m`, at: [200, 2000, 10000], of: (s) => s.far },
  { id: 'bags', name: 'Grabby', what: (n) => `Pick up ${n} bags`, at: [10, 100, 400], of: (s) => s.bags },
  { id: 'doors', name: 'Door to Door', what: (n) => `Pass ${n} doors`, at: [10, 100, 400], of: (s) => s.doors },
  { id: 'saves', name: 'Wobble Expert', what: (n) => `${n} near falls saved`, at: [10, 100, 500], of: (s) => s.saves },
  { id: 'best', name: 'Marathon', what: (n) => `${n} m in one trip`, at: [40, 100, 200], of: (s) => s.best },
  { id: 'most', name: 'Pack Mule', what: (n) => `Carry ${n} bags at once`, at: [4, 7, 10], of: (s) => s.most },
  { id: 'ladder', name: 'Show-Off', what: (n) => `Pass ${n} neighbors`, at: [2, 7, 12], of: (s) => s.ladder },
  { id: 'crowd', name: 'Crowded House', what: (n) => (n === 1 ? 'Buy a new shopper' : `Buy ${n} shoppers`), at: [1, 4, 10], of: (s) => s.owned.length },
  { id: 'days', name: 'Regular', what: (n) => `Shop on ${n} days`, at: [3, 7, 30], of: (s) => s.streak.days },
];
export const WANTS: readonly (Want & { of: (w: Walk) => number })[] = [
  { id: 'far', need: 150, text: 'walk 150 m', short: 'm', of: (w) => Math.floor(w.at) },
  { id: 'bags', need: 8, text: 'pick up 8 bags', short: 'bags', of: (w) => w.bags - 2 },
  { id: 'doors', need: 5, text: 'pass 5 doors', short: 'doors', of: (w) => w.doors },
  { id: 'saves', need: 8, text: 'save 8 near falls', short: 'saved', of: (w) => w.saves },
  { id: 'most', need: 5, text: 'carry 5 bags at once', short: 'bags at once', once: true, of: (w) => w.bags },
  { id: 'trips', need: 5, text: 'make 5 trips', short: 'trips', of: () => 1 },
];
export const freshCounts = () => ({ far: 0, bags: 0, doors: 0, saves: 0, badges: {} as Record<string, number>, today: noToday() });
export const prizeOf = (tier: number) => [30, 90, 240][tier];
export const giftOf = (stamps: number) => (stamps % CARD ? 40 : 200);
/** Adds one trip to the counters and pays the stamp when today's order is filled. */
export function noted(s: Save, w: Walk, now: Date): { save: Save; gift: number } {
  const day = dayOf(now), want = wantOf(WANTS, day), today = chase(s.today, want, day, want.of(w)), gift = today.stamps > s.today.stamps ? giftOf(today.stamps) : 0;
  return { gift, save: { ...s, coins: s.coins + gift, far: s.far + Math.floor(w.at), bags: s.bags + w.bags - 2, doors: s.doors + w.doors, saves: s.saves + w.saves, today } };
}
/** What the reminders after one and three days say: that day's order, then the nearest badge. */
export function nag(s: Save, days: number, at: Date): [string, string] | undefined {
  if (days === 1) return [`Today's list: ${wantOf(WANTS, dayOf(at)).text}`, `Do it for stamp ${(onCard(s.today) % CARD) + 1} of ${CARD}. The first walk pays double.`];
  const near = days === 3 ? closest(s, BADGES) : null;
  return near ? [`So close to the ${near.badge.name} badge`, `${near.badge.what(near.step.need)}. You are at ${near.step.have}.`] : undefined;
}

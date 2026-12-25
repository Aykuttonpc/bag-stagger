import { freshCounts, nag } from './badges.ts';
import { dayOf, noStreak, visit, type Streak } from './days.ts';
import { HOODS } from './hoods.ts';
import { BAD, NORMAL } from './loads.ts';
import { PEOPLE, whoIs } from './people.ts';
import type { Walk } from './walk.ts';

export type Pack = 'weird' | 'bad' | 'hoods';
export const PACKS: Pack[] = ['weird', 'bad', 'hoods'];
export type Save = { coins: number; plays: number; best: number; most: number; ladder: number; who: string; owned: string[]; hood: number; packs: Pack[]; tried: string[]; nudge: 'new' | 'on' | 'off'; streak: Streak } & ReturnType<typeof freshCounts>;
export const newSave = (): Save => ({ coins: 0, plays: 0, best: 0, most: 0, ladder: 0, who: PEOPLE[0].id, owned: [], hood: 0, packs: [], tried: [], nudge: 'new', streak: noStreak(), ...freshCounts() });
export function readSave(text: string | null): Save {
  const s = newSave();
  try { const old = text ? JSON.parse(text) : null; if (old && typeof old === 'object') { Object.assign(s, old); s.packs = PACKS.filter((p) => old.packs?.includes(p)); s.who = whoIs(s.who).id; s.hood = HOODS[s.hood] ? s.hood : 0; } } catch {}
  return s;
}

/** Neighbors who already walked home; each one is a flag on the street and pays once. */
export type Rival = { name: string; at: number; pay: number; color: string };
const N = ['Baby Theo', 'Mr. Dibbs', 'Kevin', 'The Twins', 'Grandma Flo', 'Mail Guy Al', 'Yoga Jen', 'Big Rhonda', 'Deputy Hank', 'Marathon Mia', 'Stilts McGee', 'The Goose'];
const M = [10, 20, 32, 45, 60, 78, 98, 120, 145, 175, 210, 250], C = ['#F15BB5', '#9B5DE5', '#1D7CF2', '#E71D36', '#2EC4B6', '#6A4C93'];
export const rival = (i: number): Rival => (i < N.length ? { name: N[i], at: M[i], pay: 15 + i * 12, color: C[i % C.length] } : { name: `The Goose, lap ${i - N.length + 2}`, at: 250 + (i - N.length + 1) * 40, pay: 160, color: C[i % C.length] });

export const hasWho = (s: Save, id: string) => { const w = whoIs(id); return w.cost === undefined ? s.packs.includes('weird') : w.cost === 0 || s.owned.includes(id); };
/** Buys a shopper when needed and picks them; null when the coins are short. */
export function pick(s: Save, id: string): Save | null {
  const cost = whoIs(id).cost;
  if (hasWho(s, id)) return { ...s, who: id };
  return cost === undefined || s.coins < cost ? null : { ...s, coins: s.coins - cost, owned: [...s.owned, id], who: id };
}
export const hasHood = (s: Save, i: number) => i === 0 || (HOODS[i].far === undefined ? s.packs.includes('hoods') : s.best >= HOODS[i].far!);
export const shelf = (s: Save) => (s.packs.includes('bad') ? [...NORMAL, ...BAD] : NORMAL);
/** The next shopper that coins can buy, to aim at after every walk. */
export const dream = (s: Save) => PEOPLE.find((p) => p.cost && !hasWho(s, p.id));

export type Paid = { coins: number; base: number; lost: number; beaten: Rival[]; best: boolean; today: boolean; short: number; opened: string };
export function home(s: Save, w: Walk, now: Date): { save: Save; paid: Paid } {
  const at = Math.floor(w.at), today = visit(s.streak, dayOf(now)), fresh = today !== s.streak, beaten: Rival[] = [];
  while (at >= rival(s.ladder + beaten.length).at) beaten.push(rival(s.ladder + beaten.length));
  const base = Math.max(1, w.bank), coins = base * (fresh ? 2 : 1) + beaten.reduce((n, r) => n + r.pay, 0), best = Math.max(s.best, at), opened = HOODS.find((h) => h.far && s.best < h.far && best >= h.far);
  return {
    save: { ...s, coins: s.coins + coins, plays: s.plays + 1, best, most: Math.max(s.most, w.bags), ladder: s.ladder + beaten.length, streak: today },
    paid: { coins, base, lost: Math.round(w.pot), beaten, best: s.best > 0 && at > s.best, today: fresh, short: Math.max(0, s.best - at), opened: opened?.name ?? '' },
  };
}
export function plan(s: Save, now: Date) {
  if (s.nudge !== 'on') return [];
  const at = (days: number) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(18, 40, 0, 0); return d; }, next = rival(s.ladder);
  const list = [
    { at: at(1), title: 'You are out of milk', body: 'The first walk of the day pays double.' },
    { at: at(3), title: `${next.name} is still ahead of you`, body: `${next.at} meters. With groceries. In those shoes.` },
    { at: at(7), title: 'The fridge is making a noise', body: 'It is empty. One trip should fix it.' },
  ];
  return list.map((n, i) => { const own = nag(s, [1, 3, 7][i], n.at); return own ? { ...n, title: own[0], body: own[1] } : n; });
}

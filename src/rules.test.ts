import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOODS, grant, hasGood } from './goods.ts';
import { HOODS } from './hoods.ts';
import { BAD, LOADS, NORMAL, pack } from './loads.ts';
import { PEOPLE, sculpt } from './people.ts';
import { dream, hasHood, hasWho, home, newSave, pick, plan, readSave, rival, shelf } from './save.ts';
import { Shape } from './shape.ts';
import { canGrab, DOOR, grab, MOST, newWalk, step, times } from './walk.ts';

const DAY = new Date(2027, 2, 3, 12), run = (w: ReturnType<typeof newWalk>, sec: number, steer: (w: ReturnType<typeof newWalk>) => number) => { const all = []; for (let i = 0; i < sec * 60 && !w.down; i++) { w.want = steer(w); all.push(...step(w, 1 / 60, () => 0.6)); } return all; };
const good = (w: ReturnType<typeof newWalk>) => Math.max(-1, Math.min(1, -(w.tilt * 1.2 + w.turn * 0.5)));

test('nobody falls before the first shove, everybody falls without help', () => {
  const w = newWalk(true); run(w, 3.9, () => 0); assert.equal(w.down, false);
  run(w, 60, () => 0); assert.equal(w.down, true); assert.ok(w.t > 4);
});
test('a steady hand gets home and doors keep the coins', () => {
  const w = newWalk(false), all = run(w, 20, good);
  assert.equal(w.down, false); assert.ok(w.at > DOOR); assert.ok(all.some((b) => b.is === 'door')); assert.ok(w.bank >= 10);
});
test('a grabbed bag pays more, tips the walker and never passes the limit', () => {
  const w = newWalk(false); assert.equal(grab(w), 0);
  w.at = w.offer - 1; assert.ok(canGrab(w)); assert.notEqual(grab(w), 0); assert.equal(w.bags, 3); assert.notEqual(w.turn, 0); assert.ok(times(3) > times(2)); assert.equal(canGrab(w), false);
  while (w.bags < MOST) { w.at = w.offer; grab(w); } w.at += 100; assert.equal(canGrab(w), false);
});
test('home counts the bank, the day, the neighbors and the record', () => {
  const w = { ...newWalk(false), at: 33.7, bank: 20, pot: 3 }, a = home(newSave(), w, DAY);
  assert.equal(a.paid.beaten.length, 3); assert.equal(a.save.ladder, 3); assert.equal(a.save.best, 33); assert.equal(a.paid.coins, 40 + 15 + 27 + 39); assert.equal(a.paid.best, false);
  const b = home(a.save, { ...w, at: 30 }, DAY); assert.equal(b.paid.short, 3); assert.equal(b.paid.coins, 20); assert.equal(b.save.best, 33);
  const c = home(b.save, { ...w, at: 64 }, DAY); assert.ok(c.paid.best); assert.equal(c.paid.opened, 'Downtown'); assert.ok(hasHood(c.save, 1));
});
test('the neighbors always get farther and never run out', () => { for (let i = 0; i < 40; i++) assert.ok(rival(i + 1).at > rival(i).at); });
test('shoppers cost coins once, weird ones only come with the pack', () => {
  const s = { ...newSave(), coins: 60 }; assert.equal(dream(s)?.id, 'gus');
  const a = pick(s, 'gus')!; assert.equal(a.coins, 10); assert.equal(pick(a, 'gus')!.coins, 10); assert.equal(pick(a, 'joan'), null); assert.equal(pick({ ...a, coins: 9999 }, 'robot'), null);
  assert.ok(hasWho(grant(a, 'weird_shoppers'), 'robot'));
});
test('every good opens what it says, twice is the same save', () => {
  for (const g of GOODS) { const a = grant(newSave(), g.sku); assert.ok(hasGood(a, g)); assert.equal(grant(a, g.sku), a); }
  const all = grant(newSave(), 'everything_bag'); assert.ok(HOODS.every((_, i) => i === 1 || hasHood(all, i))); assert.equal(shelf(all).length, 30); assert.equal(shelf(newSave()).length, 10);
  assert.equal(PEOPLE.filter((p) => p.cost === undefined).length, 8); assert.equal(BAD.length, 20); assert.equal(NORMAL.length, 10);
});
test('a broken save starts over', () => { assert.deepEqual(readSave('{oops'), newSave()); assert.equal(readSave('{"who":"nobody","hood":77}').who, 'dana'); assert.equal(readSave('{"hood":77}').hood, 0); });
test('reminders only after a yes, always in the future', () => { assert.equal(plan(newSave(), DAY).length, 0); assert.ok(plan({ ...newSave(), nudge: 'on' }, DAY).every((n) => n.at > DAY)); });
test('every model builds without broken numbers and stays light', () => {
  const fine = (g: { getAttribute: (n: string) => { array: ArrayLike<number>; count: number } }, most: number, who: string) => { const p = g.getAttribute('position'); assert.ok(p.count > 0 && p.count < most, `${who} ${p.count}`); assert.ok(Array.from(p.array).every(Number.isFinite), who); };
  for (const p of PEOPLE) for (const g of Object.values(sculpt(p))) fine(g as never, 40000, p.name);
  for (const l of LOADS) fine(pack(l, '#FFFFFF') as never, 32000, l.name);
  for (const h of HOODS) { const s = new Shape(); h.lap(s); fine(s.done() as never, 45000, h.name); }
});

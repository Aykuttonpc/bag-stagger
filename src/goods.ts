import type { Pack, Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/bag-stagger/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[] };
export const GOODS: Good[] = [
  { sku: 'everything_bag', name: 'The Everything Bag', line: 'All three below, for less', usd: '$4.99', gives: ['weird', 'bad', 'hoods'] },
  { sku: 'new_hoods', name: 'New Neighborhoods', line: 'Beach, snow, neon and the moon', usd: '$2.99', gives: ['hoods'] },
  { sku: 'weird_shoppers', name: 'Weird Shoppers', line: '8 people who should not drive', usd: '$1.99', gives: ['weird'] },
  { sku: 'bad_purchases', name: 'Bad Purchases', line: '20 things nobody needed', usd: '$1.99', gives: ['bad'] },
];
export const SKUS = GOODS.map((g) => g.sku);
export const AGAIN: string[] = [];
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
/** Parts that can be tried for one round, best first. */
export const TRY = ['weird_shoppers', 'new_hoods', 'bad_purchases'];
export const untried = (s: Save) => TRY.filter((sku) => !s.tried.includes(sku) && !hasGood(s, GOODS.find((g) => g.sku === sku)!));
/** The game as it looks with this pack on. It is shown for a free round and only kept after a payment. */
export function lend(s: Save, sku: string): Save {
  const got = grant(s, sku);
  return sku === 'weird_shoppers' ? { ...got, who: 'shark' } : sku === 'new_hoods' ? { ...got, hood: 5 } : got;
}

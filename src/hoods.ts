import { Shape } from './shape.ts';

/** One lap of a street is built once and drawn over and over; x is across, z runs from 0 to -LAP. */
export const LAP = 24;
export type Hood = { name: string; far?: number; sky: string; low: string; sun: string; path: string; line: string; lawn: string; dark?: boolean; gate: string; lap: (s: Shape) => void; back: (s: Shape) => void };
const INK = '#011627', SIDES = [-1, 1];
const tree = (s: Shape, x: number, z: number, k: number, a: string, b: string) => { s.tube('#8A5A34', x, 0.6 * k, z, 0.11 * k, 0.16 * k, 1.2 * k, 0, 0, 7); s.ball(a, x, 1.8 * k, z, 0.9 * k, 0.85 * k, 0.9 * k); s.ball(b, x + 0.4 * k, 1.45 * k, z + 0.35 * k, 0.55 * k); s.ball(b, x - 0.45 * k, 1.5 * k, z + 0.25 * k, 0.5 * k); };
/** A front that faces the walker, so windows are seen while they pass. */
const house = (s: Shape, x: number, z: number, wall: string, roof: string, door: string, h = 2.6) => {
  const f = Math.sign(-x), q = x + f * 1.32;
  s.box(wall, x, h / 2, z, 2.6, h, 4.4);
  s.tube(roof, x, h + 0.55, z, 0.02, 2.65, 1.3, 0, 0, 4); s.box('#FFFFFF', x, h, z, 2.8, 0.14, 4.6);
  s.box(door, q, 0.75, z, 0.08, 1.5, 0.8); s.ball('#FFD23F', q + f * 0.06, 0.75, z + 0.28, 0.06);
  for (const dz of [-1.4, 1.4]) { s.box('#FFFFFF', q, 1.45, z + dz, 0.06, 1, 0.95); s.box('#8FE3FF', q + f * 0.03, 1.45, z + dz, 0.06, 0.8, 0.75); s.box('#F15BB5', q + f * 0.08, 0.95, z + dz, 0.16, 0.14, 1); }
  s.box('#FFFFFF', x, 1.5, z + 2.22, 1, 1, 0.06); s.box('#8FE3FF', x, 1.5, z + 2.25, 0.8, 0.8, 0.06);
};
const lamp = (s: Shape, x: number, z: number, pole: string, glow: string) => { s.tube(pole, x, 1.5, z, 0.045, 0.07, 3, 0, 0, 7); s.box(pole, x - Math.sign(x) * 0.25, 3, z, 0.6, 0.06, 0.06); s.ball(glow, x - Math.sign(x) * 0.5, 2.92, z, 0.17, 0.13, 0.17); };
const fence = (s: Shape, x: number, a: string, b: string) => { for (const y of [0.25, 0.55]) s.box(a, x, y, -LAP / 2, 0.05, 0.07, LAP); for (let i = 0; i < 40; i++) s.box(i % 8 ? a : b, x, 0.38, -0.3 - i * 0.6, 0.07, 0.72, 0.26); };
const tower = (s: Shape, x: number, z: number, w: number, h: number, c: string, lit: string, off: string) => {
  const f = Math.sign(-x);
  s.box(c, x, h / 2, z, w, h, 4.8); s.box(INK, x, h + 0.06, z, w + 0.2, 0.16, 5);
  for (let y = 2.1; y < h - 0.4; y += 1.05) for (let i = 0; i < 4; i++) s.box((i * 7 + Math.round(y * 3)) % 5 ? lit : off, x + (f * w) / 2, y, z - 1.8 + i * 1.2, 0.08, 0.66, 0.72);
};
const awning = (s: Shape, x: number, z: number, a: string, b: string) => { const f = Math.sign(-x); for (let i = 0; i < 8; i++) s.box(i % 2 ? a : b, x + f * 0.45, 1.75, z - 1.95 + i * 0.56, 1, 0.07, 0.56, f * -0.35); s.box('#8FE3FF', x + f * 0.03, 0.9, z, 0.08, 1.3, 3.6); };
const hill = (s: Shape, list: [number, number, number, string][], z = -88) => { for (const [x, y, r, c] of list) s.ball(c, x, y, z, r, r, 0.5); };

export const HOODS: Hood[] = [
  { name: 'Maple Street', sky: '#5CC8FF', low: '#FFE3A3', sun: '#FFF3B0', path: '#FFD9A0', line: '#FFC46B', lawn: '#7ED957', gate: '#E71D36',
    lap: (s) => { for (const x of SIDES) { fence(s, x * 2.35, '#FFFFFF', '#F15BB5'); tree(s, x * 3.4, x < 0 ? -4 : -15, 1.15, '#2FB56A', '#59C77A'); s.ball('#2FB56A', x * 3, 0.3, -9.2, 0.5, 0.4, 0.7); for (let i = 0; i < 5; i++) s.ball(['#F15BB5', '#FFD23F', '#FFFFFF'][i % 3], x * 2.75 + Math.sin(i * 3) * 0.2, 0.45 + (i % 2) * 0.15, -8.7 - i * 0.25, 0.09); }
      house(s, -5.4, -9.5, '#FFD23F', '#E4572E', '#2EC4B6'); house(s, -5.6, -20, '#F15BB5', '#6A4C93', '#FFD23F', 3); house(s, 5.4, -4.5, '#2EC4B6', '#FF9F1C', '#E71D36', 2.9); house(s, 5.6, -20.5, '#FF9F1C', '#1D7CF2', '#FFFFFF');
      s.tube('#FFFFFF', 2.0, 0.45, -11, 0.05, 0.05, 0.9); s.box('#1D7CF2', 2.0, 1, -11, 0.26, 0.26, 0.42); s.box('#E71D36', 2.16, 1.16, -11, 0.03, 0.24, 0.07); },
    back: (s) => hill(s, [[-24, -4, 17, '#59C77A'], [2, -7, 18, '#6BD48A'], [26, -5, 19, '#59C77A']]) },
  { name: 'Downtown', far: 60, sky: '#FF7E67', low: '#FFD166', sun: '#FFF0C2', path: '#F4E9E1', line: '#D9C7C0', lawn: '#7A6C8F', gate: '#2EC4B6',
    lap: (s) => { tower(s, -4.4, -3.2, 3, 7, '#6A4C93', '#FFE28A', '#4B3570'); tower(s, -4.4, -10.6, 3, 5, '#E4572E', '#FFE28A', '#A83A1B'); tower(s, -4.4, -18.6, 3, 9, '#1D7CF2', '#FFE28A', '#1457AD'); tower(s, 4.4, -5, 3, 5.6, '#2EC4B6', '#FFF3C4', '#1C8D83'); tower(s, 4.4, -13, 3, 8.4, '#F15BB5', '#FFF3C4', '#B4327F'); tower(s, 4.4, -20.4, 3, 4.6, '#FF9F1C', '#FFF3C4', '#C26F00');
      awning(s, -2.88, -10.6, '#FFFFFF', '#E71D36'); awning(s, 2.88, -5, '#FFFFFF', '#1D7CF2'); awning(s, 2.88, -20.4, '#FFFFFF', '#2EC4B6'); for (const [x, z] of [[-2.05, -6], [2.05, -16]]) lamp(s, x, z, INK, '#FFF3B0');
      s.tube('#E71D36', 1.95, 0.3, -9.5, 0.13, 0.15, 0.6); s.ball('#E71D36', 1.95, 0.63, -9.5, 0.14); s.ball('#FFD23F', 1.8, 0.4, -9.5, 0.06); s.tube('#3FA34D', -2, 0.35, -14.5, 0.24, 0.2, 0.7); s.ball('#5C6B80', -2, 0.72, -14.5, 0.25, 0.09, 0.25); },
    back: (s) => { for (let i = 0; i < 16; i++) s.box(['#C8553D', '#A84263', '#D96C4B'][i % 3], -34 + i * 4.6, 3 + ((i * 7) % 5), -88, 4, 14 + ((i * 7) % 5) * 2, 0.5); } },
  { name: 'The Boardwalk', sky: '#22CFE0', low: '#FFF1C1', sun: '#FFFFFF', path: '#E8B07A', line: '#C98953', lawn: '#FFE8A8', gate: '#F15BB5',
    lap: (s) => { for (let i = 0; i < 24; i++) s.box('#C98953', 0, 0.012, -0.5 - i, 3.7, 0.012, 0.07);
      for (const x of SIDES) for (let i = 0; i < 6; i++) { s.tube('#FFFFFF', x * 2.1, 0.4, -2 - i * 4, 0.07, 0.07, 0.8, 0, 0, 8); s.box('#FFFFFF', x * 2.1, 0.72, -4 - i * 4, 0.05, 0.07, 4); }
      for (const [x, z, a] of [[-3.7, -4, '#E71D36'], [4, -10, '#1D7CF2'], [-4.4, -17, '#F15BB5'], [3.6, -21, '#FF9F1C']] as const) { s.tube('#FFFFFF', x, 1, z, 0.05, 0.05, 2); for (let i = 0; i < 10; i++) s.ball(i % 2 ? '#FFFFFF' : a, x + Math.cos(i * 0.628) * 0.55, 1.95, z + Math.sin(i * 0.628) * 0.55, 0.42, 0.18, 0.42); s.box(a, x + 0.4, 0.12, z + 0.8, 0.6, 0.06, 1.5); }
      for (const [x, z] of [[3.2, -5], [-3.1, -11.5], [5.5, -16]]) { s.tube('#B5743F', x, 1.7, z, 0.1, 0.17, 3.4, 0, 0.06, 8); for (let i = 0; i < 7; i++) s.ball(i % 2 ? '#2F9E44' : '#59C77A', x - 0.1 + Math.cos(i * 0.9) * 0.65, 3.35 - (i % 2) * 0.12, z + Math.sin(i * 0.9) * 0.65, 0.75 * Math.abs(Math.cos(i * 0.9)) + 0.16, 0.09, 0.75 * Math.abs(Math.sin(i * 0.9)) + 0.16); }
      s.ball('#E71D36', -2.9, 0.12, -8, 0.2, 0.1, 0.15); s.ball('#FFFFFF', 2.8, 0.25, -14, 0.25); s.ball('#1D7CF2', 2.8, 0.27, -13.9, 0.2, 0.26, 0.2); },
    back: (s) => { s.box('#1D9BD1', 0, -1.5, -87, 160, 7, 0.5); s.box('#FFFFFF', -14, 2.4, -86, 9, 1.2, 0.4); for (const x of [-16.5, -13.5]) s.box('#E71D36', x, 4, -86, 1.2, 2.2, 0.4); } },
  { name: 'Snow Day', sky: '#8FB8FF', low: '#FFE0F0', sun: '#FFFFFF', path: '#DCEBFF', line: '#B9D3F5', lawn: '#FFFFFF', gate: '#E71D36',
    lap: (s) => { for (const x of SIDES) for (const [z, k] of [[-3, 1.2], [-8, 0.9], [-13.5, 1.4], [-19, 1]]) { const q = x * (2.9 + (z % 3) * -0.3), y = z - (x > 0 ? 2 : 0); s.tube('#7F4F24', q, 0.2, y, 0.1, 0.12, 0.4, 0, 0, 7); for (let i = 0; i < 3; i++) { s.tube('#1F8A5B', q, (0.7 + i * 0.6) * k, y, 0.05, (0.75 - i * 0.17) * k, 0.85 * k, 0, 0, 9); s.tube('#FFFFFF', q, (0.93 + i * 0.6) * k, y, 0.04, (0.42 - i * 0.1) * k, 0.45 * k, 0, 0, 9); } for (let i = 0; i < 6; i++) s.ball(['#FFD23F', '#E71D36', '#1D7CF2'][i % 3], q + Math.cos(i * 1.7) * 0.5 * k, (0.5 + i * 0.22) * k, y + Math.abs(Math.sin(i * 1.7)) * 0.5 * k, 0.07); }
      house(s, -6, -10.5, '#C1121F', '#FFFFFF', '#FFD23F'); house(s, 6, -20, '#1D7CF2', '#FFFFFF', '#E71D36', 3); house(s, 6.2, -7, '#FF9F1C', '#FFFFFF', '#6A4C93');
      for (const [x, z] of [[-2.1, -6], [2.1, -17]]) { s.ball('#FFFFFF', x, 0.3, z, 0.36); s.ball('#FFFFFF', x, 0.8, z, 0.25); s.ball('#FF7A00', x, 0.8, z + 0.28, 0.05, 0.05, 0.12); for (const d of [-0.08, 0.08]) s.ball(INK, x + d, 0.88, z + 0.23, 0.03); } },
    back: (s) => { for (const [x, h, c] of [[-26, 22, '#6E93D6'], [-6, 17, '#86A8E4'], [15, 25, '#6E93D6'], [34, 18, '#86A8E4']] as const) { s.tube(c, x, h / 2 - 3, -88, 0.1, h * 0.7, h, 0, 0, 4); s.tube('#FFFFFF', x, h * 0.86 - 3, -87.5, 0.1, h * 0.2, h * 0.28, 0, 0, 4); } } },
  { name: 'Neon Night', sky: '#190B3D', low: '#7B1FA2', sun: '#FFE28A', path: '#3B2A6B', line: '#00F5D4', lawn: '#24104F', dark: true, gate: '#00F5D4',
    lap: (s) => { const glow = ['#FF2E93', '#00F5D4', '#FEE440', '#00BBF9']; for (const x of SIDES) { s.box('#FF2E93', x * 1.95, 0.05, -LAP / 2, 0.08, 0.08, LAP); for (let i = 0; i < 3; i++) { const z = -4 - i * 8 + (x > 0 ? 2 : 0), h = 5 + ((i * 5 + (x > 0 ? 2 : 0)) % 4) * 1.4; tower(s, x * 4.5, z, 3, h, '#2D1B69', glow[(i + (x > 0 ? 1 : 0)) % 4], '#1B0F45'); const g = glow[(i + 2) % 4], q = x * 2.95; s.box(g, q, 2.6, z + 1.5, 0.1, 2, 0.75); s.box('#190B3D', q - x * 0.06, 2.6, z + 1.5, 0.06, 1.75, 0.5); for (let j = 0; j < 3; j++) s.ball(glow[(i + j) % 4], q - x * 0.1, 2 + j * 0.6, z + 1.5, 0.05, 0.18, 0.18); } }
      for (const [x, z] of [[-2.2, -8], [2.2, -20]]) lamp(s, x, z, '#7B61FF', '#FEE440'); },
    back: (s) => { for (let i = 0; i < 18; i++) s.box(['#4A1A8C', '#5E2199', '#3B1478'][i % 3], -36 + i * 4.3, 3 + ((i * 5) % 6), -88, 3.8, 12 + ((i * 5) % 6) * 2.2, 0.5); } },
  { name: 'The Moon', sky: '#0B1040', low: '#5B3FA8', sun: '#6FE3FF', path: '#D8D3F0', line: '#B4ADDB', lawn: '#A79FD4', dark: true, gate: '#FF9F1C',
    lap: (s) => { for (const [x, z, r] of [[-3.6, -3, 1], [4.2, -7, 1.4], [-4.8, -12, 1.6], [3.2, -16, 0.8], [-3, -20, 0.7]]) { s.ring('#C9C2EC', x, 0.05, z, r, 0.2, Math.PI / 2); s.ball('#7F76B5', x, 0.01, z, r * 0.9, 0.05, r * 0.9); }
      for (const [x, z, c] of [[-5.2, -7.5, '#FF9F1C'], [5.4, -20, '#2EC4B6']] as const) { s.ball(c, x, 0.6, z, 1.7, 1.5, 1.7); s.ball('#FFF3B0', x - Math.sign(x) * 1.35, 1, z + 0.7, 0.35); s.tube('#FFFFFF', x, 2.4, z, 0.03, 0.03, 0.8); s.ball('#E71D36', x, 2.85, z, 0.12); }
      s.tube('#FFFFFF', 4.2, 1.7, -12.5, 0.45, 0.6, 2.6, 0, 0, 14); s.tube('#E71D36', 4.2, 3.4, -12.5, 0.02, 0.46, 0.9, 0, 0, 14); s.ball('#6FE3FF', 3.85, 2.2, -12.2, 0.2); for (const a of [0, 2.1, 4.2]) s.box('#E71D36', 4.2 + Math.cos(a) * 0.7, 0.45, -12.5 + Math.sin(a) * 0.7, 0.3, 0.9, 0.3);
      for (let i = 0; i < 8; i++) s.ball(i % 2 ? '#8E85C2' : '#C9C2EC', (i % 2 ? 1 : -1) * (2.2 + (i % 3) * 0.3), 0.08, -1.5 - i * 3, 0.16, 0.12, 0.14);
      s.ball('#7CFF6B', -2.6, 0.5, -16, 0.28, 0.4, 0.26); s.ball('#FFFFFF', -2.5, 0.72, -15.78, 0.12); s.ball(INK, -2.48, 0.72, -15.67, 0.06); },
    back: (s) => { hill(s, [[-22, -9, 18, '#8E85C2'], [20, -12, 22, '#9C93CF']]); s.ball('#1D7CF2', -11, 21, -86, 5, 5, 0.4); s.ball('#3FA34D', -12.5, 22, -85.5, 2, 1.5, 0.3); s.ball('#3FA34D', -9, 19, -85.5, 1.6, 1.8, 0.3); for (let i = 0; i < 60; i++) s.ball('#FFFFFF', Math.sin(i * 12.9) * 34, 12 + ((i * 37) % 30), -87, 0.1 + (i % 3) * 0.06); } },
];

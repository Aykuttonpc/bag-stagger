/** Music and effects; all of them come out of scripts/sounds.py. */
export const MUSIC: number = require('../assets/sounds/music.wav');
export const LADDER: number[] = [require('../assets/sounds/note1.m4a'), require('../assets/sounds/note2.m4a'), require('../assets/sounds/note3.m4a'), require('../assets/sounds/note4.m4a'), require('../assets/sounds/note5.m4a'), require('../assets/sounds/note6.m4a'), require('../assets/sounds/note7.m4a'), require('../assets/sounds/note8.m4a')];
export const EFFECTS = {
  tap: [require('../assets/sounds/tap.m4a')],
  whoosh: [require('../assets/sounds/whoosh1.m4a'), require('../assets/sounds/whoosh2.m4a')],
  bag: [require('../assets/sounds/bag1.m4a'), require('../assets/sounds/bag2.m4a'), require('../assets/sounds/bag3.m4a')],
  coin: [require('../assets/sounds/coin.m4a')],
  door: [require('../assets/sounds/door.m4a')],
  warn: [require('../assets/sounds/warn.m4a')],
  ball: [require('../assets/sounds/ball.m4a')],
  bird: [require('../assets/sounds/bird.m4a')],
  cat: [require('../assets/sounds/cat.m4a')],
  phew: [require('../assets/sounds/phew.m4a')],
  crash: [require('../assets/sounds/crash.m4a')],
  pass: [require('../assets/sounds/pass.m4a')],
  win: [require('../assets/sounds/win.m4a')],
  coins: [require('../assets/sounds/coins.m4a')],
  buy: [require('../assets/sounds/buy.m4a')],
  wrong: [require('../assets/sounds/wrong.m4a')],
} satisfies Record<string, number[]>;
export type Effect = keyof typeof EFFECTS;

import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badges, Count, Near, Order, Stamp } from './src/Badges';
import { noted, prizeOf } from './src/badges';
import { claim, stepOf, type Badge } from './src/climb';
import { dayOf, shuffled, visit } from './src/days';
import { buzz, NATIVE } from './src/feel';
import { freeTry } from './src/deal';
import { GOODS, grant, hasGood, lend, untried } from './src/goods';
import { HOODS } from './src/hoods';
import { useKeep } from './src/keep';
import type { Load } from './src/loads';
import { PEOPLE } from './src/people';
import { askNudges, setNudges } from './src/remind';
import { dream, hasHood, hasWho, home, newSave, pick, plan, readSave, rival, shelf, type Paid, type Save } from './src/save';
import { Flip, Shop } from './src/Screens';
import { play, playStep } from './src/sound';
import { Offer } from './src/Offer';
import { StageView } from './src/stage';
import { Bits, BLUE, Btn, Burst, Dot, Fat, Float, Icon, INK, LIME, Pop, PURP, Receipt, RED, Sway, T, Tag, WHITE, YELL, FONT } from './src/ui';
import { useTill } from './src/useTill';
import { brag, More, ShareMark } from './src/More';
import { goodMoment } from './src/review';
import { canGrab, DOOR, grab, newWalk, SCARY, step, WARN, type Walk } from './src/walk';
import { newWorld, type Flag } from './src/world';

type Phase = 'load' | 'home' | 'walk' | 'end' | 'people' | 'places' | 'badges' | 'shop';
type Word = { id: number; text: string; x: number; y: number; size: number; color: string };
const FONTS: Record<string, number> = Platform.OS === 'web' ? { Chango_400Regular: require('@expo-google-fonts/chango/400Regular/Chango_400Regular.ttf') } : {};
const n0 = (n: number) => n.toLocaleString('en-US');
const PHEW = ['PHEW!', 'SAVED IT!', 'NAILED IT!', 'TOTALLY FINE!'];
const OUCH = ['CLEANUP!', 'MY EGGS!', 'SO CLOSE!', 'WORTH IT!', 'NOT THE MILK!'];

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Game /></SafeAreaProvider>;
}
function Game() {
  const [font] = useFonts(FONTS), win = useWindowDimensions(), edge = useSafeAreaInsets(), width = Math.min(win.width, 480), height = win.height, left = (win.width - width) / 2, top = edge.top, bottom = edge.bottom;
  const [phase, setPhase] = useState<Phase>('load'), at = useRef<Phase>('load'), from = useRef<Phase[]>([]), [, tick] = useState(0);
  const [words, setWords] = useState<Word[]>([]), [paid, setPaid] = useState<(Paid & { gift: number; at: number; title: string }) | null>(null), [won, setWon] = useState(''), [seen, setSeen] = useState(0);
  const world = useMemo(newWorld, []), walk = useRef<Walk | null>(null), cart = useRef<{ held: Load[]; rest: Load[]; flags: Flag[]; past: number; record: boolean }>({ held: [], rest: [], flags: [], past: 0, record: false }).current;
  const lent = useRef<string | null>(null);
  const hits = useRef<'ball' | 'bird' | 'cat'>('ball'), finger = useRef<{ x: number; y: number } | null>(null), freeze = useRef(0), fell = useRef(0), ids = useRef(0), paint = useRef(0), row = useRef(0), busy = useRef(false), roll = useRef(new Animated.Value(0)).current, scare = useRef(new Animated.Value(0)).current;
  const { save, now, keep, sure, ready, sound, flipSound } = useKeep<Save>(newSave, readSave, () => go('home'));
  const till = useTill(ready, async (sku, asked) => {
    const next = grant(now.current, sku);
    if (next !== now.current) keep(asked ? lend(next, sku) : next);
    await sure();
    if (asked) { play('buy'); buzz('good'); setWon(GOODS.find((g) => g.sku === sku)?.name ?? ''); }
  });
  const go = (p: Phase) => { at.current = p; finger.current = null; if (p === 'home') lent.current = null; if (p === 'home' || p === 'people' || p === 'places') { world.stand(); world.carry(shelf(now.current).slice(0, 2)); } setPhase(p); };
  const redraw = () => tick((n) => n + 1);
  const say = (text: string, x: number, y: number, size = 22, color = WHITE) => { const id = ++ids.current; setWords((w) => [...w.slice(-4), { id, text, x, y, size, color }]); setTimeout(() => setWords((w) => w.filter((v) => v.id !== id)), 900); };

  const low = phase === 'walk' ? 0 : phase === 'end' ? Math.min(230, height * 0.29) : phase === 'home' ? (save.plays ? 74 : 45) : 50;
  const shown = lent.current && (phase === 'walk' || phase === 'end') ? lend(save, lent.current) : save;
  if (ready) { world.size(width, height); world.build(phase === 'places' ? seen : shown.hood); world.dress(phase === 'people' ? PEOPLE[seen].id : shown.who); }

  /** A giant grocery bag passes over the screen, and the next page is behind it. */
  const cut = (run: () => void) => {
    if (busy.current) return;
    busy.current = true; play('whoosh', 0.7);
    const to = (toValue: number, easing: (n: number) => number) => Animated.timing(roll, { toValue, duration: 190, easing, useNativeDriver: NATIVE });
    to(1, Easing.out(Easing.quad)).start(() => { run(); requestAnimationFrame(() => { busy.current = false; to(2, Easing.in(Easing.quad)).start(({ finished }) => { if (finished) roll.setValue(0); }); }); });
  };
  const open = (p: Phase, index = 0) => { if (busy.current) return; play('tap'); from.current.push(at.current); cut(() => { setSeen(index); go(p); }); };
  const close = () => {
    if (busy.current) return;
    play('tap');
    const to = at.current === 'walk' || at.current === 'end' ? 'home' : from.current.pop() ?? 'home';
    cut(() => { walk.current = null; go(to); });
  };
  const nextLoad = () => { if (!cart.rest.length) cart.rest = shuffled(shelf(lent.current ? lend(now.current, lent.current) : now.current).filter((l) => !cart.held.includes(l)), Math.random); return cart.rest.shift()!; };
  const begin = (sku: string | null) => {
    if (sku) keep({ ...now.current, tried: [...now.current.tried, sku] });
    lent.current = sku;
    const s = now.current, w = newWalk(s.plays === 0), all = shuffled(shelf(sku === 'bad_purchases' ? lend(s, sku) : s), Math.random);
    cart.held = all.slice(0, 2); cart.rest = all.slice(2); cart.past = 0; cart.record = false;
    cart.flags = [0, 1].map((i) => rival(s.ladder + i)); if (s.best > 4) cart.flags.push({ at: s.best, color: '#FFD23F' });
    walk.current = w; row.current = 0; from.current = []; fell.current = 0; scare.setValue(0);
    world.stand(); world.carry(cart.held); world.offer(cart.rest[0], 2); world.flags(cart.flags); setPaid(null); go('walk'); play('pass', 0.5);
  };
  const start = () => { if (busy.current) return; play('tap'); cut(() => begin(null)); };
  const tryOut = (sku: string) => { if (busy.current) return; play('win'); cut(() => begin(sku)); };
  const take = (b: Badge<Save>) => { const was = now.current, s = claim(was, b); if (s === was) { play('tap', 0.5); return; } keep({ ...s, coins: s.coins + prizeOf(stepOf(was, b).tier) }); play('coins'); buzz('good'); };
  const finish = (w: Walk) => {
    const out = home(now.current, w, new Date()), extra = noted(out.save, w, new Date());
    keep(extra.save); setPaid({ ...out.paid, gift: extra.gift, at: Math.floor(w.at), title: out.paid.best ? 'NEW RECORD!' : OUCH[now.current.plays % OUCH.length] });
    at.current = 'end'; setPhase('end');
    if (out.paid.best || out.paid.beaten.length || out.paid.opened) { play('win'); buzz('good'); world.cheer(26, 0, 0, 2.6); }
    setTimeout(() => play('coins'), 300);
    if ((out.paid.best && now.current.plays > 1) || out.paid.beaten.length) goodMoment(() => at.current === 'end' && walk.current === w);
  };
  const reach = () => {
    const w = walk.current;
    if (!w || w.down) return;
    if (!canGrab(w)) { if (Number.isFinite(w.offer) && w.offer - w.at < 9) say('NOT YET!', width / 2, height * 0.4, 20); return; }
    const load = cart.rest.shift()!, side = grab(w);
    cart.held = [...cart.held, load]; world.carry(cart.held); cart.rest.unshift(nextLoad()); world.offer(cart.rest[0], cart.held.length); world.cheer(8, side * 0.8, -0.4, 1.4);
    play('bag'); buzz('heavy'); say(`+ ${load.name.toUpperCase()}`, width / 2, height * 0.36, load.name.length > 15 ? 15 : 19, YELL); redraw();
  };

  const frame = (dt: number) => {
    const p = at.current, w = walk.current;
    if (p === 'walk' && w) {
      if (freeze.current > 0) { freeze.current -= dt; world.frame(0, w, 'walk'); return; }
      if (!finger.current) w.want *= Math.exp(-dt * 14);
      for (const b of step(w, dt, Math.random)) {
        if (b.is === 'coin') play('coin', 0.35);
        else if (b.is === 'door') { play('door'); buzz('good'); world.cheer(16); say(`+${b.n} SAFE`, width / 2, height * 0.3, 32, LIME); redraw(); }
        else if (b.is === 'warn') { hits.current = w.shove!.what; play('warn', 0.7); redraw(); }
        else if (b.is === 'shove') { play(hits.current); buzz('light'); world.jolt(); redraw(); }
        else if (b.is === 'missed') { play('whoosh', 0.4); world.offer(cart.rest[0], cart.held.length); }
        else if (b.is === 'save') { play('phew'); playStep(Math.min(7, row.current), 0.6); say(PHEW[row.current++ % PHEW.length], width / 2, height * 0.42, 24, BLUE); }
        else if (b.is === 'fall') { play('crash'); buzz('bad'); world.spill(w); freeze.current = 0.08; fell.current = 0.95; finger.current = null; redraw(); }
      }
      const s = now.current, next = rival(s.ladder + cart.past);
      if (!w.down && w.at >= next.at) { cart.past++; play('pass'); buzz('good'); world.cheer(14); say(`BYE, ${next.name.toUpperCase()}!`, width / 2, height * 0.48, next.name.length > 9 ? 17 : 22, YELL); cart.flags = [0, 1].map((i) => rival(s.ladder + cart.past - 1 + i)); if (s.best > 4) cart.flags.push({ at: s.best, color: '#FFD23F' }); world.flags(cart.flags); redraw(); }
      if (!w.down && !cart.record && s.best > 4 && w.at > s.best) { cart.record = true; play('win'); world.cheer(24); say('NEW RECORD!', width / 2, height * 0.24, 32, YELL); }
      if (w.down && (fell.current -= dt) <= 0) finish(w);
      scare.setValue(w.down ? 0 : Math.sign(w.tilt) * Math.min(1, Math.max(0, Math.abs(w.tilt) - 0.22) / (SCARY - 0.22)));
    }
    world.frame(dt, w, at.current === 'walk' ? 'walk' : at.current === 'end' ? 'end' : 'home', low, at.current === 'home' ? 1.1 : 0);
    paint.current += dt;
    if (paint.current > 0.1 && at.current === 'walk') { paint.current = 0; redraw(); }
  };

  const down = (e: GestureResponderEvent) => { if (at.current === 'walk') finger.current = { x: e.nativeEvent.pageX - left, y: e.nativeEvent.pageY }; };
  const drag = (e: GestureResponderEvent) => {
    const f = finger.current, w = walk.current, y = e.nativeEvent.pageY;
    if (!f || !w || at.current !== 'walk') return;
    w.want = Math.max(-1, Math.min(1, (e.nativeEvent.pageX - left - f.x) / (width * 0.3)));
    // The lowest point of the thumb is where a swipe up starts, so grabbing works in the middle of a lean.
    if (y > f.y) f.y = y; else if (f.y - y > 45) { f.y = y; reach(); }
  };
  const up = () => { finger.current = null; };

  useEffect(() => {
    if (!ready) return;
    const tell = () => { setNudges(plan(now.current, new Date())).catch(() => {}); };
    tell();
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') { finger.current = null; tell(); } });
    return () => sub.remove();
  }, [ready, save.nudge, save.plays]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (won) { setWon(''); return true; } if (at.current === 'home' || at.current === 'load') return false; close(); return true; });
    return () => sub.remove();
  });
  if (Platform.OS === 'web') Object.assign((globalThis as any).__bag ??= {}, { now, keep, go, at, walk, world, reach });
  if (!ready || (!font && Platform.OS === 'web')) return <View style={{ flex: 1, backgroundColor: YELL }} />;

  const w = walk.current, foe = rival(save.ladder + (phase === 'walk' ? cart.past : 0)), fresh = visit(save.streak, dayOf(new Date())) !== save.streak, wish = dream(save), coins = <Tag><Icon is="coin" size={20} /><T size={16}>{n0(save.coins)}</T></Tag>;
  const near = !!w && !w.down && w.offer - w.at < 7 && w.offer - w.at > -0.6, meters = w ? Math.floor(w.at) : 0;
  const kept = lent.current, deal = phase !== 'end' ? undefined : GOODS.find((g) => g.sku === (kept && !hasGood(save, g) ? kept : kept ? '' : freeTry(save.plays, untried(save))));
  const person = PEOPLE[seen] ?? PEOPLE[0], place = HOODS[seen] ?? HOODS[0], owns = hasWho(save, person.id);
  return (
    <View style={{ flex: 1, backgroundColor: INK, alignItems: 'center' }}>
      <View style={{ width, flex: 1, overflow: 'hidden' }}>
        <StageView stage={world.stage} onFrame={frame} />
        <View accessibilityLabel="Street" style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => true} onResponderStart={down} onResponderMove={drag} onResponderEnd={up} onResponderTerminate={up} onResponderTerminationRequest={() => false} />
        {phase === 'home' && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingBottom: bottom + 14, paddingHorizontal: 14, justifyContent: 'space-between' }]}>
            <View pointerEvents="box-none">
              <View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flexDirection: 'row', gap: 8 }}><Dot is={sound ? 'sound' : 'mute'} label="Sound" onPress={flipSound} /><More font={{ fontFamily: FONT }} look={{ width: 44, height: 44, borderRadius: 23, borderWidth: 3, borderColor: INK, backgroundColor: PURP, borderBottomWidth: 7 }} onTap={() => play('tap')} /></View>{coins}</View>
              <View pointerEvents="none" style={{ alignItems: 'center', marginTop: -14 }}><Sway by={4} ms={900}><Fat size={40} color={YELL}>BAG</Fat></Sway><Sway by={2} ms={700} style={{ marginTop: -14 }}><Fat size={40} color={WHITE}>STAGGER</Fat></Sway></View>
            </View>
            <View pointerEvents="box-none" style={{ gap: 11 }}>
              {save.nudge === 'new' && save.plays > 2 && (
                <Pressable accessibilityRole="button" accessibilityLabel="Remind me about the daily double" onPress={() => { play('tap'); askNudges().then((ok) => keep({ ...now.current, nudge: ok ? 'on' : 'off' })).catch(() => keep({ ...now.current, nudge: 'off' })); }} style={{ position: 'absolute', left: 0, top: -62, width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: INK, backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center' }}><Sway by={9} ms={200}><Icon is="bell" size={28} /></Sway></Pressable>
              )}
              {save.plays > 0 && <Order save={save} day={dayOf(new Date())} />}
              <Tag h={40} style={{ alignSelf: 'stretch' }}><Icon is="flag" size={22} /><T size={13} style={{ flex: 1, textAlign: 'left' }}>{`Pass ${foe.name}: ${foe.at} m`}</T><T size={13}>{`+${foe.pay}`}</T><Icon is="coin" size={18} /></Tag>
              <View><Btn label="Start walking" h={80} color={RED} onPress={start}><Fat size={32}>ONE TRIP!</Fat></Btn>{fresh && <View pointerEvents="none" style={{ position: 'absolute', right: -6, top: -24, transform: [{ rotate: '12deg' }] }}><Burst size={68} color={YELL}><T size={19}>X2</T><T size={8}>TODAY</T></Burst></View>}</View>
              <View style={{ flexDirection: 'row', gap: 10 }}>{([['people', 'Shoppers', () => open('people', Math.max(0, PEOPLE.findIndex((q) => q.id === save.who)))], ['places', 'Streets', () => open('places', save.hood)], ['badges', 'Badges', () => open('badges')], ['shop', 'Shop', () => open('shop')]] as const).map(([icon, name, run], i) => <Btn key={icon} label={name} h={72} color={[YELL, BLUE, '#FF9EC4', WHITE][i]} style={{ flex: 1 }} onPress={run}><View style={{ alignItems: 'center' }}><Icon is={icon} size={34} /><T size={10.5}>{name}</T></View>{icon === 'badges' && <Count save={save} />}</Btn>)}</View>
            </View>
          </View>
        )}
        {phase === 'walk' && w && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingHorizontal: 12 }]}>
            {[-1, 1].map((side) => <Animated.View key={side} pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, width: 26, left: side < 0 ? 0 : undefined, right: side > 0 ? 0 : undefined, backgroundColor: RED, opacity: scare.interpolate({ inputRange: [-1, 0, 1], outputRange: side < 0 ? [0.85, 0, 0] : [0, 0, 0.85] }) }} />)}
            <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Dot is="back" label="Quit" onPress={close} />
              <View pointerEvents="none" style={{ alignItems: 'center', marginTop: -4 }}><Fat size={42}>{`${meters} m`}</Fat></View>
              <Tag style={{ minWidth: 58 }}><Icon is="coin" size={20} /><T size={16}>{w.bank}</T></Tag>
            </View>
            <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Tag h={32}><Icon is="flag" size={17} /><T size={12}>{`${foe.name}: ${Math.max(0, Math.ceil(foe.at - w.at))} m`}</T></Tag>
              {w.pot >= 1 && <Tag h={32} color={YELL}><T size={12}>{`${Math.floor(w.pot)} at risk`}</T></Tag>}
            </View>
            <View accessible accessibilityLabel={`Next gate in ${Math.ceil((w.doors + 1) * DOOR - w.at)} meters`} pointerEvents="none" style={{ height: 14, borderRadius: 7, borderWidth: 3, borderColor: INK, backgroundColor: WHITE, marginTop: 7, overflow: 'hidden' }}><View style={{ height: 8, width: `${((w.at - w.doors * DOOR) / DOOR) * 100}%`, backgroundColor: LIME }} /></View>
          </View>
        )}
        {phase === 'walk' && w?.shove && <View key={Math.round(w.t - (WARN - w.shove.in))} pointerEvents="none" style={{ position: 'absolute', top: height * 0.4, left: w.shove.side > 0 ? 12 : undefined, right: w.shove.side < 0 ? 12 : undefined }}><Pop tilt={w.shove.side * 6}><Burst size={92} color={RED}><Icon is={w.shove.what} size={46} /></Burst></Pop></View>}
        {phase === 'walk' && w && near && !w.first && <View pointerEvents="none" style={{ position: 'absolute', bottom: bottom + 34, left: 0, right: 0, alignItems: 'center' }}><Pop><Fat size={canGrab(w) ? 30 : 21} color={canGrab(w) ? YELL : WHITE}>{canGrab(w) ? 'SWIPE UP!' : 'BAG AHEAD'}</Fat></Pop></View>}
        {phase === 'walk' && w?.first && !w.down && (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: bottom + 26, left: 0, right: 0, alignItems: 'center', gap: 8 }}>
            {near ? <><Sway by={0} ms={300}><Icon is="up" size={canGrab(w) ? 62 : 44} /></Sway><Fat size={canGrab(w) ? 24 : 20} color={YELL}>{canGrab(w) ? 'SWIPE UP TO GRAB!' : 'A BAG IS COMING'}</Fat></>
              : w.at < 11 ? <><Slide width={width} /><Fat size={22}>DRAG TO STAY UP</Fat></> : null}
          </View>
        )}
        {words.map((q) => <Float key={q.id} x={q.x} y={q.y} w={width}><Fat size={q.size} color={q.color}>{q.text}</Fat></Float>)}
        {phase === 'end' && paid && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end', paddingBottom: bottom + 14, paddingHorizontal: 14 }]}>
            <Pop style={{ alignItems: 'center', marginBottom: 8 }}><Receipt width={width - 40}>
              <View style={{ alignItems: 'center', marginTop: -26 }}><Pop tilt={-3} wait={60}><Fat size={27} color={paid.best ? YELL : RED}>{paid.title}</Fat></Pop></View>
              <T size={46} color={INK}>{`${n0(paid.at)} m`}</T>
              <T size={12} color={PURP}>{paid.opened ? `New street: ${paid.opened}` : paid.short > 0 && paid.short <= 15 ? `${paid.short} m short of your record` : `${Math.max(1, rival(save.ladder).at - paid.at)} m more to pass ${rival(save.ladder).name}`}</T>
              <View style={{ borderTopWidth: 3, borderStyle: 'dashed', borderColor: '#A9C4D6', marginVertical: 7 }} />
              <Line name="Carried safely" sum={`+${paid.base}`} />
              {paid.today && <Line name="First walk today" sum="X2" />}
              {paid.beaten.slice(-2).map((r) => <Line key={r.name} name={`Passed ${r.name}`} sum={`+${r.pay}`} />)}
              {paid.lost > 0 && <Line name="Dropped" sum={`-${paid.lost}`} color={RED} />}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 5 }}><Icon is="coin" size={30} /><T size={30}>{`+${n0(paid.coins)}`}</T></View>
              <View style={{ alignItems: 'center' }}><Stamp save={save} day={dayOf(new Date())} gift={paid.gift} /></View>
              <View style={{ marginTop: 5 }}>{deal ? <Offer good={deal} keep={!!kept} till={till} onTry={() => tryOut(deal.sku)} /> : <Near save={save} onPress={() => open('badges')} />}</View>
              {wish && !deal && <Pressable accessibilityRole="button" accessibilityLabel={`${wish.name}, ${save.coins} of ${wish.cost} coins`} onPress={() => open('people', PEOPLE.indexOf(wish))} style={{ height: 32, borderRadius: 16, borderWidth: 3, borderColor: INK, backgroundColor: '#DCEBF5', overflow: 'hidden', justifyContent: 'center', marginTop: 6, marginBottom: 4 }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(1, save.coins / wish.cost!) * 100}%`, backgroundColor: save.coins >= wish.cost! ? LIME : YELL }} /><T size={12}>{save.coins >= wish.cost! ? `Get ${wish.name}!` : `${wish.name}  ${n0(save.coins)}/${wish.cost}`}</T></Pressable>}
            </Receipt></Pop>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Btn label="Home" h={68} color={WHITE} style={{ flex: 1 }} onPress={close} size={18} />
              <Btn label="Share" h={68} color={YELL} style={{ width: 66 }} onPress={() => { play('tap'); brag(`🛍️ I staggered ${paid.at} m home without dropping the bags in Bag Stagger. Beat that.`); }}><ShareMark /></Btn>
              <Btn label="Again" h={68} color={RED} style={{ flex: 1.7 }} onPress={start}><Fat size={28}>AGAIN!</Fat></Btn>
            </View>
          </View>
        )}
        {phase === 'people' && <Flip title="SHOPPERS" name={person.name} at={seen} count={PEOPLE.length} top={top} bottom={bottom} right={coins} onClose={close} onTurn={(by) => { play('tap'); setSeen((seen + by + PEOPLE.length) % PEOPLE.length); }} button={
          owns ? <Btn label={save.who === person.id ? 'Walking' : 'Pick'} h={62} color={LIME} off={save.who === person.id} onPress={() => { const next = pick(now.current, person.id); if (next) { keep(next); play('bag'); } }}><T size={21}>{save.who === person.id ? 'PICKED' : 'PICK'}</T></Btn>
            : person.cost === undefined ? <Btn label="See in the shop" h={62} color={YELL} onPress={() => open('shop')}><Icon is="lock" size={26} /><T size={17}>Weird Shoppers</T></Btn>
              : <Btn label={`Get ${person.name} for ${person.cost} coins`} h={62} color={LIME} off={save.coins < person.cost} onPress={() => { const next = pick(now.current, person.id); if (next) { keep(next); play('buy'); buzz('good'); world.cheer(24, 0, 0.5); } }}><Icon is="coin" size={26} /><T size={21}>{n0(person.cost)}</T>{save.coins < person.cost && <T size={12}>{`${n0(person.cost - save.coins)} to go`}</T>}</Btn>} />}
        {phase === 'places' && <Flip title="STREETS" name={place.name} at={seen} count={HOODS.length} top={top} bottom={bottom} right={coins} onClose={close} onTurn={(by) => { play('tap'); setSeen((seen + by + HOODS.length) % HOODS.length); }} button={
          hasHood(save, seen) ? <Btn label={save.hood === seen ? 'Here now' : 'Walk here'} h={62} color={LIME} off={save.hood === seen} onPress={() => { keep({ ...now.current, hood: seen }); play('bag'); }}><T size={21}>{save.hood === seen ? 'HERE NOW' : 'WALK HERE'}</T></Btn>
            : place.far ? <Btn label={`Walk ${place.far} meters to open`} h={62} off onPress={() => {}}><Icon is="lock" size={24} /><T size={15}>{`Walk ${place.far} m to open`}</T></Btn>
              : <Btn label="See in the shop" h={62} color={YELL} onPress={() => open('shop')}><Icon is="lock" size={26} /><T size={15}>New Neighborhoods</T></Btn>} />}
        {phase === 'badges' && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: PURP, paddingTop: top + 8, paddingBottom: bottom + 12, paddingHorizontal: 12, gap: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Dot is="back" label="Back" onPress={close} /><Fat size={30}>BADGES</Fat>{coins}</View>
            <Badges save={save} onTake={take} />
          </View>
        )}
        {phase === 'shop' && <Shop save={save} till={till} top={top} bottom={bottom} onClose={() => { if (busy.current) return; play('tap'); const to = from.current.pop() ?? 'home', back = seen; cut(() => { setSeen(back); go(to); }); }} />}
        {!!won && <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setWon('')} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(1,22,39,0.72)', alignItems: 'center', justifyContent: 'center' }]}><Bits /><Pop tilt={-3} style={{ width: '88%' }}><View style={{ borderRadius: 26, borderWidth: 4, borderColor: INK, backgroundColor: YELL, padding: 22 }}><T size={23} lines={2}>{won}</T><T size={16}>is yours forever</T></View></Pop></Pressable>}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -6, right: -6, top: -70, height: height + 140, backgroundColor: YELL, borderWidth: 5, borderColor: INK, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: roll.interpolate({ inputRange: [0, 1, 2], outputRange: [height + 160, 0, -height - 160] }) }] }}><View style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 16, backgroundColor: '#C46A00' }} /><View style={{ position: 'absolute', bottom: 14, left: 0, right: 0, height: 16, backgroundColor: '#C46A00' }} /><Icon is="face" size={190} /></Animated.View>
      </View>
    </View>
  );
}
const Line = ({ name, sum, color = INK }: { name: string; sum: string; color?: string }) => <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={13} color={color}>{name}</T><T size={13} color={color}>{sum}</T></View>;
/** A see-through thumb that shows the only move of the game. */
function Slide({ width }: { width: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, -1, 0].map((toValue) => Animated.timing(v, { toValue, duration: toValue ? 620 : 310, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 5, borderColor: INK, backgroundColor: 'rgba(255,255,255,0.85)', transform: [{ translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-width * 0.25, width * 0.25] }) }] }} />;
}

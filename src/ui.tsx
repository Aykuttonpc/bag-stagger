import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { NATIVE } from './feel';
import { E, e, INK, k, l, P, R, r, S, star, type Mark } from './pen';

export { INK };
export const RED = '#E71D36', YELL = '#FF9F1C', BLUE = '#2EC4B6', LIME = '#7ED957', PURP = '#6A4C93', ICE = '#CBF3F0', WHITE = '#FFFFFF';
export const FONT = 'Chango_400Regular';
export function T({ children, size = 16, color = INK, style, lines = 1 }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return <Text numberOfLines={lines} adjustsFontSizeToFit={lines === 1} allowFontScaling={false} style={[{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.22, color, textAlign: 'center' }, style]}>{children}</Text>;
}
/** Fat round letters with an ink rim and a heavy bottom, like a balloon full of groceries. */
export function Fat({ children, size = 40, color = WHITE, deep = Math.max(3, size * 0.13) }: { children: string; size?: number; color?: string; deep?: number }) {
  const rim = Math.max(2, size * 0.06), at: number[][] = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * rim, Math.sin((i * Math.PI) / 4) * rim]);
  for (const q of [0.35, 0.7, 1]) at.push([0, deep * q + rim]);
  return (
    <View accessible accessibilityLabel={children} style={{ paddingLeft: rim, paddingRight: rim, paddingTop: rim, paddingBottom: rim + deep }}>
      {at.map(([x, y], i) => <T key={i} size={size} style={{ position: 'absolute', left: rim + x, right: rim - x, top: rim + y }}>{children}</T>)}
      <T size={size} color={color}>{children}</T>
    </View>
  );
}
export const Art = memo(function Art({ marks, size, box, flat }: { marks: Mark[]; size: number; box?: [number, number, number]; flat?: string }) {
  const [x, y, w] = box ?? [-3, -3, 106];
  return (
    <Svg width={size} height={size} viewBox={`${x} ${y} ${w} ${w}`}>
      {marks.map((m, i) => <Path key={i} d={`M${m.pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}${m.closed ? 'Z' : ''}`} fill={m.fill ? flat ?? m.fill : 'none'} stroke={m.line ? flat ?? m.line : 'none'} strokeWidth={m.width} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
});
const ICONS = {
  back: [k(INK, 16, 62, 20, 32, 50, 62, 80)], next: [k(INK, 16, 38, 20, 68, 50, 38, 80)], check: [k(INK, 17, 20, 54, 42, 76, 82, 26)],
  sound: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), l(INK, 8, 64, 36, 72, 50, 64, 64), l(INK, 8, 76, 24, 90, 50, 76, 76)], mute: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), k(INK, 9, 66, 38, 90, 62), k(INK, 9, 90, 38, 66, 62)],
  coin: [E(YELL, 50, 50, 42), e('#FFE680', 50, 50, 30), P(RED, ...star(50, 52, 22, 9))],
  people: [E('#FFC49B', 50, 28, 20), S(RED, 22, 92, 26, 60, 50, 50, 74, 60, 78, 92), P(WHITE, 4, 62, 24, 62, 26, 92, 2, 92), P(YELL, 76, 62, 96, 62, 98, 92, 74, 92)],
  places: [P(YELL, 8, 48, 34, 22, 60, 48, 60, 92, 8, 92), P(BLUE, 58, 18, 94, 18, 94, 92, 58, 92), R(RED, 26, 62, 18, 30, 3), r(WHITE, 66, 30, 8, 12), r(WHITE, 80, 30, 8, 12), r(WHITE, 66, 54, 8, 12), r(WHITE, 80, 54, 8, 12)],
  bag: [P(YELL, 16, 34, 84, 34, 90, 94, 10, 94), l(INK, 8, 34, 34, 36, 10, 64, 10, 66, 34), P(WHITE, ...star(50, 64, 18, 8))],
  shop: [P(YELL, 10, 44, 48, 8, 90, 8, 92, 50, 54, 90), E(WHITE, 74, 25, 8), k(INK, 8, 34, 50, 56, 70)],
  lock: [l(INK, 9, 30, 48, 32, 18, 68, 18, 70, 48), R(YELL, 18, 44, 64, 46, 6), e(INK, 50, 66, 7)],
  badges: [P(PURP, 24, 6, 48, 6, 58, 46, 38, 52), P(RED, 76, 6, 52, 6, 42, 46, 62, 52), E(YELL, 50, 66, 28), P(WHITE, ...star(50, 66, 17, 8))],
  bell: [S(YELL, 50, 10, 74, 30, 78, 60, 90, 76, 50, 80, 10, 76, 22, 60, 26, 30), E(RED, 50, 86, 9, 7)],
  star: [P(YELL, ...star(50, 54, 46, 20))], nostar: [P('#C9CEDA', ...star(50, 54, 46, 20))],
  flag: [k(INK, 9, 22, 6, 22, 94), P(RED, 24, 10, 90, 30, 24, 54)],
  face: [E(WHITE, 32, 34, 15, 19), E(WHITE, 68, 34, 15, 19), e(INK, 36, 38, 7), e(INK, 64, 38, 7), S(RED, 24, 66, 50, 60, 76, 66, 50, 92)],
  up: [P(WHITE, 50, 4, 94, 50, 68, 50, 68, 94, 32, 94, 32, 50, 6, 50)],
  ball: [E(WHITE, 50, 50, 44), S(RED, 50, 6, 74, 28, 74, 72, 50, 94, 40, 50), S('#1D7CF2', 8, 40, 24, 16, 34, 50, 24, 84, 8, 60)],
  bird: [S('#8FA3B8', 8, 60, 34, 40, 60, 20, 78, 24, 80, 44, 64, 78, 30, 82), P(YELL, 78, 28, 98, 36, 80, 42), S('#5B6E82', 26, 50, 50, 46, 46, 72, 14, 78), e(INK, 68, 33, 5)],
  cat: [P(YELL, 14, 8, 38, 28, 62, 28, 86, 8, 88, 60, 66, 90, 34, 90, 12, 60), E(WHITE, 34, 52, 9, 11), E(WHITE, 66, 52, 9, 11), e(INK, 35, 54, 5), e(INK, 65, 54, 5), l(INK, 6, 40, 74, 50, 70, 60, 74)],
} satisfies Record<string, Mark[]>;
export type IconName = keyof typeof ICONS;
export const Icon = ({ is, size = 26 }: { is: IconName; size?: number }) => <Art marks={ICONS[is]} size={size} />;

const deeper = (c: string) => ({ [RED]: '#9E0F24', [YELL]: '#C46A00', [BLUE]: '#148A7F', [LIME]: '#4C9E2B', [PURP]: '#412B60', [WHITE]: '#A9C4D6' })[c] ?? '#47586B';
/** A chunky pill on a thick base; pressing it squashes the base. */
export function Btn({ label, onPress, color = YELL, text = INK, size = 20, h = 58, style, off, children }: { label: string; onPress: () => void; color?: string; text?: string; size?: number; h?: number; style?: StyleProp<ViewStyle>; off?: boolean; children?: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current, to = (toValue: number) => Animated.spring(v, { toValue, friction: 4, tension: 300, useNativeDriver: NATIVE }).start(), round = Math.min(26, h / 2);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off }} disabled={off} onPressIn={() => to(1)} onPressOut={() => to(0)} onPress={onPress} style={[{ height: h }, style]}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: round, backgroundColor: off ? '#6E7F92' : deeper(color), borderWidth: 3, borderColor: INK }]} />
      <Animated.View style={{ height: h - 8, borderRadius: round, borderWidth: 3, borderColor: INK, backgroundColor: off ? '#9FB0C0' : color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 9, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }) }] }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: round * 0.7, right: round * 0.7, top: 4, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' }} />
        {children ?? <T size={size} color={text} style={{ flexShrink: 1 }}>{label}</T>}
      </Animated.View>
    </Pressable>
  );
}
export const Dot = ({ is, label, onPress, size = 46, color = WHITE }: { is: IconName; label: string; onPress: () => void; size?: number; color?: string }) => <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: 3, borderBottomWidth: 7, borderColor: INK, alignItems: 'center', justifyContent: 'center' }}><Icon is={is} size={size * 0.5} /></Pressable>;
export const Tag = ({ children, color = WHITE, style, h = 38 }: { children: ReactNode; color?: string; style?: StyleProp<ViewStyle>; h?: number }) => <View style={[{ height: h, borderRadius: h / 2, borderWidth: 3, borderColor: INK, backgroundColor: color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 11 }, style]}>{children}</View>;
/** Till paper, torn off at the bottom. */
export function Receipt({ children, width }: { children: ReactNode; width: number }) {
  const n = 16, w = width / n, teeth = Array.from({ length: n }, (_, i) => `L${((i + 0.5) * w).toFixed(1)} 12L${((i + 1) * w).toFixed(1)} 1`).join('');
  return <View style={{ width }}><View style={{ backgroundColor: WHITE, borderWidth: 3, borderBottomWidth: 0, borderColor: INK, borderTopLeftRadius: 10, borderTopRightRadius: 10, paddingHorizontal: 14, paddingBottom: 4 }}>{children}</View><Svg width={width} height={14}><Path d={`M1.5 0V1${teeth}V0Z`} fill={WHITE} /><Path d={`M1.5 0V1${teeth}V0`} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></Svg></View>;
}
/** The jagged sticker every sale needs. */
export function Burst({ children, size = 90, color = RED, arms = 14 }: { children: ReactNode; size?: number; color?: string; arms?: number }) {
  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><View style={StyleSheet.absoluteFill}><Art marks={[P(color, ...star(50, 50, 49, 39, arms))]} size={size} /></View><View>{children}</View></View>;
}
export function Pop({ children, wait = 0, tilt = 0, style }: { children: ReactNode; wait?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(wait), Animated.spring(v, { toValue: 1, friction: 4, tension: 130, useNativeDriver: NATIVE })]); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.2], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${tilt - 14}deg`, `${tilt}deg`] }) }] }]}>{children}</Animated.View>;
}
/** Leans from side to side like something full of air. */
export function Sway({ children, style, by = 3, ms = 460 }: { children: ReactNode; style?: StyleProp<ViewStyle>; by?: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(v, { toValue, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, [ms]);
  return <Animated.View style={[style, { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${-by}deg`, `${by}deg`] }) }] }]}>{children}</Animated.View>;
}
export function Float({ children, x, y, w = 220, ms = 800 }: { children: ReactNode; x: number; y: number; w?: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - w / 2, top: y - 30, width: w, alignItems: 'center', opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }, { scale: v.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0.4, 1.25, 1, 1] }) }] }}>{children}</Animated.View>;
}
/** Paper strips thrown from the middle. */
export function Bits({ n = 30 }: { n?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, far = 120 + ((i * 47) % 140), up = Math.sin(a) * far;
        return <Animated.View key={i} style={{ position: 'absolute', width: 9, height: 20 + (i % 3) * 6, backgroundColor: [RED, YELL, BLUE, LIME, WHITE][i % 5], opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * far] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, up - 60, up + 60] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * (300 + i * 20)}deg`] }) }] }} />;
      })}
    </View>
  );
}

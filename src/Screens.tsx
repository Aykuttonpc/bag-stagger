import { useEffect, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { GOODS, hasGood, SITE } from './goods';
import type { Save } from './save';
import { BLUE, Btn, Burst, Dot, Fat, Icon, ICE, INK, LIME, Pop, PURP, RED, Sway, T, WHITE, YELL } from './ui';
import type { Till } from './useTill';

/** The live street stays on screen while the player flips through people or places. */
export function Flip({ title, name, at, count, top, bottom, right, button, onTurn, onClose }: { title: string; name: string; at: number; count: number; top: number; bottom: number; right: ReactNode; button: ReactNode; onTurn: (by: number) => void; onClose: () => void }) {
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingBottom: bottom + 14, paddingHorizontal: 14, justifyContent: 'space-between' }]}>
      <View pointerEvents="box-none" style={{ gap: 6 }}><View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Dot is="back" label="Back" onPress={onClose} />{right}</View><View pointerEvents="none" style={{ alignItems: 'center' }}><Fat size={30}>{title}</Fat></View></View>
      <View style={{ backgroundColor: PURP, borderRadius: 28, borderWidth: 3, borderColor: INK, padding: 14, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Dot is="back" label="Previous" color={YELL} onPress={() => onTurn(-1)} /><Pop key={name} style={{ flex: 1, alignItems: 'center' }}><Fat size={name.length > 11 ? 16 : 22}>{name}</Fat></Pop><Dot is="next" label="Next" color={YELL} onPress={() => onTurn(1)} /></View>
        <View accessible accessibilityLabel={`${at + 1} of ${count}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 5 }}>{Array.from({ length: count }, (_, i) => <View key={i} style={{ width: i === at ? 14 : 7, height: 7, borderRadius: 4, backgroundColor: i === at ? YELL : '#A58CC9' }} />)}</View>
        {button}
      </View>
    </View>
  );
}
const PICS: Record<string, ReactNode> = {
  everything_bag: <Sway by={7} ms={500}><Icon is="bag" size={78} /></Sway>, new_hoods: <Icon is="places" size={62} />, weird_shoppers: <Icon is="people" size={62} />, bad_purchases: <Icon is="shop" size={62} />,
};
/** Four products on four shelves. */
export function Shop({ save, till, top, bottom, onClose }: { save: Save; till: Till; top: number; bottom: number; onClose: () => void }) {
  useEffect(() => { till.look(); }, []);
  const off = till.off(GOODS[0], GOODS.slice(1).filter((g) => !hasGood(save, g)));
  const links: [string, () => void][] = [[till.busy === 'restore' ? 'Restoring...' : 'Restore', till.bringBack], ['Privacy', () => { Linking.openURL(`${SITE}privacy.html`).catch(() => {}); }], ['Support', () => { Linking.openURL(SITE).catch(() => {}); }]];
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: BLUE, paddingTop: top + 8, paddingBottom: bottom + 8 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }}><Dot is="back" label="Back" onPress={onClose} /><View style={{ flex: 1, alignItems: 'center' }}><Fat size={32}>SHOP</Fat></View><View style={{ width: 46 }} /></View>
      <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
        {GOODS.map((g, i) => (
          <View key={g.sku}>
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 102, paddingHorizontal: 14, gap: 10 }}>
              <Pop wait={i * 70} style={{ width: 86, height: 90, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: [RED, ICE, YELL, LIME][i], borderWidth: 3, borderColor: INK }}>{PICS[g.sku]}</Pop>
              <View style={{ flex: 1, gap: 4 }}><T size={g.name.length > 17 ? 14 : 16} color={INK}>{g.name}</T><T size={10} color={INK}>{g.line}</T>
                {hasGood(save, g) ? <View style={{ alignSelf: 'center', flexDirection: 'row', gap: 6, backgroundColor: WHITE, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}><Icon is="check" size={16} /><T size={12}>Yours forever</T></View> : <Btn label={till.busy === g.sku ? '...' : till.price(g.sku, g.usd)} color={i ? WHITE : YELL} size={17} h={44} off={!!till.busy} onPress={() => till.pay(g.sku)} />}
              </View>
              {i === 0 && off > 0 && !hasGood(save, g) && <View pointerEvents="none" style={{ position: 'absolute', left: 2, top: -12, transform: [{ rotate: '-14deg' }] }}><Burst size={62} color={PURP}><T size={8} color={WHITE}>SAVE</T><T size={13} color={WHITE}>{`${off}%`}</T></Burst></View>}
            </View>
            <View style={{ height: 13, marginTop: 5, backgroundColor: '#148A7F', borderTopWidth: 3, borderBottomWidth: 3, borderColor: INK }} />
          </View>
        ))}
      </View>
      <T size={11}>One payment. No ads, no subscription.</T>
      {till.note ? <Pressable accessibilityRole="button" onPress={till.hush} hitSlop={8} style={s.links}><T size={12} lines={2}>{till.note}</T></Pressable>
        : <View style={s.links}>{links.map(([name, go]) => <Pressable key={name} accessibilityRole="link" accessibilityLabel={name} onPress={go} hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}><T size={12} style={{ textDecorationLine: 'underline' }}>{name}</T></Pressable>)}</View>}
    </View>
  );
}
const s = StyleSheet.create({ links: { height: 36, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 } });

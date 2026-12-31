import { useContext, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { FLOWS4, MOODS } from '@/data/lists';
import type { Flow, Mood } from '@/state/types';
import { color, motion, radius } from '@/styles/tokens';
import { Fine, Icon, LookContext, Pic } from './basics';
import type { ImageName } from './images';
import { buzz, Chosen, ms, Pop } from './motion';
import { Press } from './press';
import { Tick } from './rows';
import { T } from './text';

export function Option({ label, hint, on, onPress }: { label: string; hint?: string; on: boolean; onPress: () => void }) {
  const qs = useContext(LookContext) === 'qs';
  return (
    <Press accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { buzz('pick'); onPress(); }} style={[c.opt, qs && { minHeight: 62, paddingVertical: 8 }]}>
      <Chosen on={on} style={c.optOn} />
      <View style={{ flex: 1 }}>
        <T w={600} style={{ fontSize: 18, lineHeight: 24 }}>{label}</T>
        {hint && <T c="ink3" style={{ fontSize: 15, lineHeight: 20 }}>{hint}</T>}
      </View>
      <Tick on={on} />
    </Press>
  );
}
type Opt = string | { label: string; hint?: string };
/** One pick from a short list. */
export function Options({ options, value, onChange }: { options: readonly Opt[]; value: string | null | undefined; onChange: (v: string) => void }) {
  const qs = useContext(LookContext) === 'qs';
  return (
    <View style={{ gap: qs ? 12 : 14 }} accessibilityRole="radiogroup">
      {options.map((o) => {
        const { label, hint } = typeof o === 'string' ? { label: o, hint: undefined } : o;
        return <Option key={label} label={label} hint={hint} on={value === label} onPress={() => onChange(label)} />;
      })}
    </View>
  );
}
/** Any number of picks. `none` clears the rest, and the rest clear it. */
export function toggleMany(list: string[], label: string, none?: string) {
  if (list.includes(label)) return list.filter((x) => x !== label);
  return label === none ? [label] : [...list.filter((x) => x !== none), label];
}

/** Picker with one always on. `strong` fills the chosen one with violet. `top` is the slimmer one under a tab title. */
export function Segments({ options, value, onChange, strong, top }: { options: readonly string[]; value: string; onChange: (v: string) => void; strong?: boolean; top?: boolean }) {
  const at = options.indexOf(value);
  const [width, setWidth] = useState(0);
  const x = useState(() => new Animated.Value(at))[0];
  useEffect(() => { Animated.timing(x, { toValue: at, duration: ms(motion.press * 2), easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [at, x]);
  const slot = (width - 8) / options.length;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[c.seg, top && { height: 54, borderRadius: 27 }]}>
      {/* The white pill slides under the words. */}
      {width > 0 && at >= 0 && <Animated.View style={[c.segOn, { position: 'absolute', left: 4, top: 4, bottom: 4, width: slot, borderRadius: 22, transform: [{ translateX: Animated.multiply(x, slot) }] }, strong && { backgroundColor: color.violet }]} />}
      {options.map((o) => {
        const on = o === value;
        return (
          <Press key={o} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { if (!on) buzz('pick'); onChange(o); }} scale={1} style={[c.segItem, on && !width && c.segOn, on && !width && strong && { backgroundColor: color.violet }]}>
            <T w={on ? 700 : 500} c={on ? (strong ? 'white' : 'ink') : 'ink3'} numberOfLines={1}>{o}</T>
          </Press>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress, arrow, wide }: { label: string; on?: boolean; onPress: () => void; arrow?: boolean; /** Fills half a row, for the two column grid. */ wide?: boolean }) {
  return (
    <Press accessibilityState={{ selected: !!on }} onPress={() => { buzz('pick'); onPress(); }} style={[c.chip, wide && c.chipWide]}>
      <Chosen on={!!on} style={{ borderRadius: 27, backgroundColor: color.violet }} />
      {on && <Icon name="tick" small c="white" />}
      <T w={on ? 600 : 500} c={on ? 'white' : 'ink'} style={wide && { fontSize: 16.5 }}>{label}</T>
      {arrow && <Icon name="next" small c="violet" />}
    </Press>
  );
}
export function Chips({ options, value, onChange, more }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; more?: () => void }) {
  // Something picked under More still shows here, so she can take it off again.
  const all = [...options, ...value.filter((v) => !options.includes(v))];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {all.map((o) => <Chip key={o} label={o} on={value.includes(o)} onPress={() => onChange(toggleMany(value, o))} />)}
      {more && <Chip label="More" arrow onPress={more} />}
    </View>
  );
}

const DROP = 'M16 3c5 6.5 9.5 11.5 9.5 17a9.5 9.5 0 0 1-19 0C6.500 14.500 11 9.500 16 3z';
const FILL_FROM: Partial<Record<Flow, number>> = { Light: 20, Medium: 12, Heavy: 3 };
/** Period flow: one pick. The drop fills up from light to heavy. */
export function FlowPicker({ value, onChange }: { value?: Flow; onChange: (f: Flow) => void }) {
  return (
    <View style={c.flow}>
      {FLOWS4.map((f) => {
        const on = value === f;
        return (
          <Press key={f} accessibilityState={{ selected: on }} accessibilityLabel={f} onPress={() => { buzz('pick'); onChange(f); }} scale={1} style={c.flowItem}>
            <Chosen on={on} edge={0} style={c.flowOn} />
            <Pop on={on}>
            <Svg width={30} height={34} viewBox="0 0 32 34" fill="none">
              {f === 'None' ? <Path d={`${DROP}M5 30L27 6`} stroke={color.ink3} strokeWidth={2} strokeLinecap="round" /> : (
                <>
                  <Defs><ClipPath id={`flow-${f}`}><Rect x={0} y={FILL_FROM[f]} width={32} height={34} /></ClipPath></Defs>
                  <Path d={DROP} fill="#F8DAD4" /><Path d={DROP} fill={color.period} clipPath={`url(#flow-${f})`} /><Path d={DROP} stroke={color.period} strokeWidth={1.8} />
                </>
              )}
            </Svg>
            </Pop>
            <T w={on ? 700 : 500} style={{ fontSize: 15, lineHeight: 18 }}>{f}</T>
          </Press>
        );
      })}
    </View>
  );
}
/** Tap again to clear. */
export function MoodPicker({ value, onChange }: { value?: Mood; onChange: (m: Mood | undefined) => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {MOODS.map((m, i) => {
        const on = value === m;
        return (
          <Press key={m} accessibilityState={{ selected: on }} onPress={() => { buzz('pick'); onChange(on ? undefined : m); }} style={{ width: 60, alignItems: 'center' }}>
            <Pop on={on} by={1.08} style={{ marginBottom: 9 }}>
              <Chosen on={on} edge={0} style={{ borderRadius: 27, boxShadow: `0px 0px 0px 3px #fff, 0px 0px 0px 5.5px ${color.violet}` }} />
              <Pic name={`moods-${i + 1}` as ImageName} style={{ width: 54, height: 54, borderRadius: 27 }} />
            </Pop>
            <T w={on ? 700 : 500} c={on ? 'ink' : 'ink3'} style={{ fontSize: 14.5, lineHeight: 19 }}>{m}</T>
          </Press>
        );
      })}
    </View>
  );
}

/** Plus and minus. Always at the same height, and the button stops at the limit. */
export function Stepper({ value, min, max, unit, note, onChange }: { value: number; min: number; max: number; unit: string; note?: string; onChange: (n: number) => void }) {
  const qs = useContext(LookContext) === 'qs';
  const button = (icon: 'minus' | 'plus', label: string, stop: boolean, to: number) => (
    <Press accessibilityLabel={label} accessibilityState={{ disabled: stop }} onPress={() => { if (!stop) { buzz('pick'); onChange(to); } }} style={[c.step, stop && { opacity: 0.5 }]}><Icon name={icon} c="violetDeep" /></Press>
  );
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: qs ? 84 : 16 }}>
        {button('minus', 'Less', value <= min, value - 1)}
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${value} ${unit}`} style={{ alignItems: 'center' }}>
          <Pop on={value} by={1.05}><T v="numberHuge">{value}</T></Pop><T w={600} style={{ fontSize: 17, lineHeight: 23.8 }}>{unit}</T>
        </View>
        {button('plus', 'More', value >= max, value + 1)}
      </View>
      {note && <Fine center style={{ marginTop: 22 }}>{note}</Fine>}
    </View>
  );
}

const c = StyleSheet.create({
  opt: {
    minHeight: 68, paddingVertical: 12, paddingRight: 18, paddingLeft: 22, borderRadius: radius.choice, flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: '#fff', boxShadow: '0px 10px 22px -16px rgba(74,44,140,0.4)',
  },
  optOn: { borderRadius: radius.choice, backgroundColor: '#fff', boxShadow: `0px 0px 0px 2px ${color.violet}, 0px 14px 26px -14px rgba(82,50,160,0.5)` },
  seg: { flexDirection: 'row', height: 52, borderRadius: 26, padding: 4, backgroundColor: color.off },
  segItem: { flex: 1, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: '#fff', boxShadow: '0px 5px 14px -5px rgba(74,44,140,0.4)' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 7, height: 48, borderRadius: 24, paddingLeft: 15, paddingRight: 18,
    backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: '#fff', boxShadow: '0px 6px 14px -8px rgba(74,44,140,0.3)',
  },
  chipWide: { height: 54, borderRadius: 27, paddingLeft: 10, paddingRight: 10, justifyContent: 'center', backgroundColor: '#fff', boxShadow: `0px 0px 0px 1px ${color.sky}`, flexGrow: 1, flexBasis: '45%' },
  flow: { flexDirection: 'row', height: 104, borderRadius: 28, padding: 5, gap: 4, backgroundColor: 'rgba(214,196,250,0.42)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', boxShadow: 'inset 0px 2px 8px rgba(98,66,174,0.13)' },
  flowItem: { flex: 1, borderRadius: 23, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10, gap: 6 },
  flowOn: { borderRadius: 23, backgroundColor: '#fff', boxShadow: `0px 8px 18px -6px rgba(74,44,140,0.35), 0px 0px 0px 2px ${color.violet}` },
  step: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', boxShadow: `0px 0px 0px 1px ${color.fieldLine}, 0px 10px 20px -12px rgba(74,44,140,0.5)` },
});

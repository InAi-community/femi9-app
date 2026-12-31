import { Children, type ReactNode } from 'react';
import { Animated, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { color } from '@/styles/tokens';
import { Icon, type IconName, RowsBox } from './basics';
import { buzz, Chosen, useFade } from './motion';
import { Press } from './press';
import { T } from './text';

/** A list with a hairline between rows. */
export function Rows({ children, tight, style }: { children: ReactNode; tight?: boolean; style?: StyleProp<ViewStyle> }) {
  const rows = Children.toArray(children);
  if (!rows.length) return null;
  return (
    <RowsBox style={style}>
      {rows.map((row, i) => <View key={i} style={[r.cell, tight && { minHeight: 52, paddingVertical: 4 }, i > 0 && r.line]}>{row}</View>)}
    </RowsBox>
  );
}

export interface RowProps {
  title: ReactNode;
  sub?: ReactNode;
  icon?: IconName;
  /** Short value on the right: "8 Jan". `big` makes it a large light number. */
  value?: ReactNode;
  big?: boolean | 'sm' | 'md';
  /** Before the words, such as a day number. */
  lead?: ReactNode;
  right?: ReactNode;
  href?: string;
  onPress?: () => void;
  danger?: boolean;
}
/** A list row, 72 px or taller. Every row that opens something gets an arrow. Put it inside Rows. */
export function Row({ title, sub, icon, value, big, lead, right, href, onPress, danger }: RowProps) {
  const opens = !!(href || onPress);
  const inner = (
    <>
      {icon && <Icon name={icon} c={danger ? 'alert' : 'violet'} />}
      {lead}
      <View style={r.words}>
        <T v="rowTitle" c={danger ? 'alert' : 'ink'}>{title}</T>
        {sub != null && sub !== '' && <T c="ink2" style={r.sub}>{sub}</T>}
      </View>
      {value != null && (big
        ? <T w={300} numberOfLines={1} style={{ fontSize: big === 'sm' ? 24 : big === 'md' ? 26 : 32, lineHeight: 34, letterSpacing: -0.9 }}>{value}</T>
        : <T c="ink3" numberOfLines={1}>{value}</T>)}
      {right}
      {opens && <View style={value != null && { marginLeft: -8 }}><Icon name="next" small c={danger ? 'alert' : 'ink'} /></View>}
    </>
  );
  return opens ? <Press href={href} onPress={onPress} scale={1} style={r.row} pressedStyle={{ opacity: 0.6 }}>{inner}</Press> : <View style={r.row}>{inner}</View>;
}

/** Saves by itself. On or Off is written beside the switch, never colour alone. */
export function SwitchRow({ title, sub, icon, on, onChange }: { title: string; sub?: string; icon?: IconName; on: boolean; onChange: (on: boolean) => void }) {
  const slide = useFade(on);
  return (
    <Press accessibilityRole="switch" accessibilityState={{ checked: on }} onPress={() => { buzz('pick'); onChange(!on); }} scale={1} style={r.row}>
      {icon && <Icon name={icon} c="violet" />}
      <View style={r.words}><T v="rowTitle">{title}</T>{sub && <T c="ink2" style={r.sub}>{sub}</T>}</View>
      <T c="ink3" style={{ fontSize: 15, lineHeight: 21, marginRight: -6 }}>{on ? 'On' : 'Off'}</T>
      <View style={[r.track, { backgroundColor: color.switchOff }]}>
        <Chosen on={on} edge={0} style={{ borderRadius: 16, backgroundColor: color.violet }} />
        <Animated.View style={[r.knob, { transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }]} />
      </View>
    </Press>
  );
}

/** The round tick on choices and checklists. */
export const Tick = ({ on, style }: { on: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[r.tick, style]}><TickIn on={on} /></View>
);
function TickIn({ on }: { on: boolean }) {
  const v = useFade(on);
  return (
    <Animated.View style={[r.tickIn, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
      <Icon name="tick" size={15} stroke={2.8} c="white" />
    </Animated.View>
  );
}

/** A tick with a line of text: consent, checklists. `soft` is the smaller text used for consent. */
export function CheckRow({ children, on, onChange, right, soft }: { children: ReactNode; on: boolean; onChange: (on: boolean) => void; right?: ReactNode; soft?: boolean }) {
  return (
    <Press accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => { buzz('pick'); onChange(!on); }} scale={1} style={r.row}>
      <Tick on={on} />
      <View style={r.words}>{soft ? <T w={600} style={{ fontSize: 16, lineHeight: 22 }}>{children}</T> : <T v="rowTitle">{children}</T>}</View>
      {right != null && <T v="small" c="ink3">{right}</T>}
    </Press>
  );
}

const r = StyleSheet.create({
  cell: { minHeight: 72, paddingVertical: 12, justifyContent: 'center' },
  line: { borderTopWidth: 1, borderTopColor: color.sky },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 44 },
  words: { flex: 1, minWidth: 0 },
  sub: { fontSize: 15, lineHeight: 20, marginTop: 1 },
  track: { width: 52, height: 32, borderRadius: 16, padding: 3, flexDirection: 'row' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', boxShadow: '0px 2px 5px rgba(43,23,75,0.35)' },
  tickIn: { position: 'absolute', left: -2, top: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: color.violet, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#8E7AB8', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});

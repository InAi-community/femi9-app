import { type ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { DayKind } from '@/lib/cycle';
import { addDays, addMonths, daysInMonth, fmtFull, fmtWeekdayShort, type ISODate, makeISO, MONTHS, parts, weekday } from '@/lib/dates';
import { color, dayRow, motion, paint, space } from '@/styles/tokens';
import { LookContext, Pic, RoundButton } from './basics';
import { buzz, Float, isCalm } from './motion';
import { Press } from './press';
import { T } from './text';

/** How far a day drops as it moves away from the middle: it rides a 640 px circle. */
const drop = (dx: number) => dayRow.radius - Math.sqrt(dayRow.radius ** 2 - Math.min(Math.abs(dx), 300) ** 2);
const BEND = Array.from({ length: 13 }, (_, i) => (i - 6) * 50);

export const Band = () => (
  <Svg width="100%" height={134} viewBox="0 0 390 134" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
    <Defs><LinearGradient id="band" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff" stopOpacity={0.66} /><Stop offset="1" stopColor="#fff" stopOpacity={0.36} /></LinearGradient></Defs>
    <Path d="M0 30.4A640 640 0 0 1 390 30.4V134A640 640 0 0 0 0 134Z" fill="url(#band)" />
    <Path d="M0 30.4A640 640 0 0 1 390 30.4M0 134A640 640 0 0 1 390 134" fill="none" stroke="#fff" strokeWidth={1.2} />
  </Svg>
);

/** The curved row itself. Opens with `middle` in the centre. */
function Arc({ count, middle, children, label }: { count: number; middle: number; children: (i: number) => ReactNode; label: string }) {
  const [width, setWidth] = useState(useWindowDimensions().width);
  const centre = (i: number) => space.edge + i * dayRow.pitch + 28;
  const last = centre(count - 1) + 28 + space.edge - width;
  const start = Math.max(0, Math.min(last, centre(middle) - width / 2));
  const x = useState(() => new Animated.Value(start))[0];
  const ref = useRef<ScrollViewInstance>(null);
  return (
    <View style={{ marginHorizontal: -space.edge, height: 134 }}>
      <Band />
      <Animated.ScrollView ref={ref as never} horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} scrollEventThrottle={16}
        contentOffset={{ x: start, y: 0 }} onLayout={(e) => { setWidth(e.nativeEvent.layout.width); ref.current?.scrollTo({ x: start, animated: false }); }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: true })}
        style={StyleSheet.absoluteFill} contentContainerStyle={{ paddingTop: 15, paddingHorizontal: space.edge, gap: 8 }}>
        {Array.from({ length: count }, (_, i) => {
          const at = centre(i) - width / 2;
          return (
            <Animated.View key={i} style={{ width: 56, transform: [{ translateY: x.interpolate({ inputRange: BEND.map((b) => at + b), outputRange: BEND.map(drop), extrapolate: 'clamp' }) }] }}>
              {children(i)}
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

const DOT: Partial<Record<DayKind, ViewStyle>> = {
  period: { backgroundColor: color.period }, periodLikely: { backgroundColor: color.periodSoft, borderWidth: 1.5, borderColor: color.period },
  fertile: { backgroundColor: color.fertile, borderWidth: 1.5, borderColor: color.amber }, ovulation: { backgroundColor: color.amber, borderWidth: 1.5, borderColor: color.amber },
};
interface DaysProps { today: ISODate; mark: (d: ISODate) => DayKind | null; before?: number; after?: number }

function Day({ date, today, mark, arc }: { date: ISODate; today: ISODate; mark: DayKind | null; arc?: boolean }) {
  const now = date === today;
  // Past days open that day's log; coming days open the calendar.
  const href = date > today ? '/track/calendar' : now ? '/track' : `/day?date=${date}`;
  return (
    <Press href={href} scale={0.95} accessibilityLabel={`${now ? 'Today, ' : ''}${fmtFull(date)}`} style={{ alignItems: 'center', gap: arc ? 6 : 8, width: 56 }}>
      <T w={now ? 700 : 500} c={now ? 'ink' : 'ink3'} style={{ fontSize: 14, lineHeight: 18 }}>{now ? 'Today' : fmtWeekdayShort(date)}</T>
      <View style={[y.day, arc && { width: 44, height: 44, backgroundColor: 'transparent' }, now && y.now, now && arc && { width: 48, height: 48, marginVertical: -2 }]}>
        <T w={now ? 700 : 500} style={{ fontSize: 20, lineHeight: 28 }}>{parts(date).d}</T>
      </View>
      <View style={[{ width: 8, height: 8, borderRadius: 4 }, mark && DOT[mark]]} />
    </Press>
  );
}
/** Curved day row for the Home screens. */
export function DayArc({ today, mark, before = 14, after = 10 }: DaysProps) {
  return (
    <Arc key={today} count={before + after + 1} middle={before} label="Days, scrolls left to right">
      {(i) => { const d = addDays(today, i - before); return <Day arc date={d} today={today} mark={mark(d)} />; }}
    </Arc>
  );
}
/** Straight day row, used in Track. It starts at today unless `before` is given. */
export function DayStrip({ today, mark, before = 14, after = 10 }: DaysProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Days, scrolls left to right"
      style={{ marginHorizontal: -space.edge, flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingHorizontal: space.edge, paddingTop: 4, paddingBottom: 6 }}>
      {Array.from({ length: before + after + 1 }, (_, i) => addDays(today, i - before)).map((d) => <Day key={d} date={d} today={today} mark={mark(d)} />)}
    </ScrollView>
  );
}
/** Pregnancy weeks 4 to 40, on the same curve. */
export function WeekArc({ week, selected, onSelect }: { week: number; selected: number; onSelect: (w: number) => void }) {
  return (
    <Arc count={Math.max(40, week) - 3} middle={week - 4} label="Weeks, scrolls left to right">
      {(i) => {
        const w = i + 4;
        const on = w === selected;
        return (
          <Press scale={0.95} accessibilityLabel={`Week ${w}`} accessibilityState={{ selected: on }} onPress={() => onSelect(w)} style={{ alignItems: 'center', gap: 4 }}>
            <T w={on ? 700 : 500} c={on ? 'ink' : 'ink3'} style={{ fontSize: 14, lineHeight: 18 }}>{on ? 'Week' : ' '}</T>
            <View style={[y.day, { width: 44, height: 44, backgroundColor: 'transparent' }, on && y.week]}><T w={400} style={{ fontSize: on ? 31 : 22, lineHeight: on ? 43 : 31 }}>{w}</T></View>
          </Press>
        );
      }}
    </Arc>
  );
}

const RING: Record<DayKind, [fill: string, stroke: string, width: number, r: number]> = {
  period: [color.period, '#fff', 1.5, 6], periodLikely: [color.periodSoft, color.period, 1.7, 5.4], after: [color.afterPeriod, '#fff', 1.5, 6],
  fertile: [color.fertile, color.amber, 1.7, 5.4], ovulation: [color.fertile, color.amber, 1.7, 7.5], before: ['#F1F4FF', color.beforePeriod, 1.7, 5.4], plain: [color.violetSoft, '#fff', 1.5, 5.4],
};
/** The ring draws itself the first time it is seen, once a day. */
let drawnOn = '';
function useDraw(count: number) {
  const [shown, setShown] = useState(() => (drawnOn === new Date().toDateString() || isCalm() ? count : 0));
  useEffect(() => {
    drawnOn = new Date().toDateString();
    if (shown >= count) return;
    const id = setTimeout(() => setShown((n) => Math.min(count, n + 1)), motion.ring / count);
    return () => clearTimeout(id);
  }, [shown, count]);
  return shown;
}
/** One dot per day of her cycle, clockwise from the top. Today is the sun. */
export function CycleRing({ kinds, day, label, children }: { kinds: DayKind[]; day: number; label: string; children: ReactNode }) {
  const shown = useDraw(kinds.length);
  const dots = useMemo(() => kinds.map((k, i) => {
    const a = ((i + 0.5) / kinds.length) * 2 * Math.PI;
    return { k, cx: +(150 + 134 * Math.sin(a)).toFixed(1), cy: +(150 - 134 * Math.cos(a)).toFixed(1) };
  }), [kinds]);
  return (
    <View style={{ width: 300, height: 300, alignSelf: 'center', transform: [{ scale: 0.89 }], marginTop: -46, marginBottom: -17 }}>
      <Press href="/track" onPress={() => buzz('pick')} scale={0.985} accessibilityLabel={label} accessibilityHint="Opens Track" style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: 40, top: 40, width: 220, height: 220, borderRadius: 110, backgroundImage: paint.orb, boxShadow: '0px 26px 60px -8px rgba(104,72,190,0.5), 0px 0px 70px rgba(255,255,255,0.75)' }} />
      <Float drift={0} swell={0.018} style={{ position: 'absolute', left: 34, top: 34, width: 232, height: 232 }}><Pic name="v-orb" style={{ width: 232, height: 232, opacity: 0.92 }} /></Float>
      <View style={{ position: 'absolute', left: 36, top: 40, width: 228, height: 220, borderRadius: 114, backgroundImage: paint.veil }} />
      <Svg width={300} height={300} viewBox="0 0 300 300" style={{ position: 'absolute', overflow: 'visible' }}>
        <Defs><RadialGradient id="sun"><Stop offset="0.2" stopColor={color.sun} stopOpacity={0.75} /><Stop offset="1" stopColor={color.sun} stopOpacity={0} /></RadialGradient></Defs>
        <Circle cx={150} cy={150} r={134} fill="none" stroke="#fff" strokeWidth={1.5} />
        {dots.slice(0, shown).map(({ k, cx, cy }, i) => {
          if (i + 1 === Math.min(day, kinds.length)) return <G key={i}><Circle cx={cx} cy={cy} r={25} fill="url(#sun)" /><Circle cx={cx} cy={cy} r={11.5} fill={color.sun} stroke="#fff" strokeWidth={2.5} /></G>;
          const [fill, stroke, w, r] = RING[k];
          return <Circle key={i} cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={w} />;
        })}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
      </Press>
    </View>
  );
}
/** The three lines inside the ring. */
export const RingWords = ({ top, big, bigStyle, strong, line }: { top: string; big: ReactNode; bigStyle?: import('react-native').TextStyle; strong: string; line?: string }) => (
  <>
    <T center w={600} style={{ fontSize: 17, lineHeight: 22 }}>{top}</T>
    <T center v="numberRing" style={[{ marginTop: 2, marginBottom: 4 }, bigStyle]}>{big}</T>
    <T center w={600} style={{ fontSize: 17, lineHeight: 22 }}>{strong}</T>
    {!!line && <T center style={{ fontSize: 15, lineHeight: 20, maxWidth: 150 }}>{line}</T>}
  </>
);

/** Month name with arrows. `large` is the Track calendar's title. */
export function MonthHead({ month, onChange, large }: { month: ISODate; onChange: (m: ISODate) => void; large?: boolean }) {
  const { y: year, m } = parts(month);
  const qs = useContext(LookContext) === 'qs';
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: large ? 22 : qs ? 6 : 14 }}>
      {large
        ? <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}><T w={300} accessibilityRole="header" style={{ fontSize: 40, lineHeight: 46, letterSpacing: -1.2 }}>{MONTHS[m - 1]}</T><T c="ink3" style={{ fontSize: 17 }}>{year}</T></View>
        : <T v="sectionTitle" accessibilityRole="header">{`${MONTHS[m - 1]} ${year}`}</T>}
      <View style={{ flexDirection: 'row', marginRight: -12 }}>
        <RoundButton icon="back" label="Previous month" onPress={() => onChange(addMonths(month, -1))} />
        <RoundButton icon="next" label="Next month" onPress={() => onChange(addMonths(month, 1))} />
      </View>
    </View>
  );
}
type Ribbon = 'period' | 'fertile' | null;
const GROUP: Partial<Record<DayKind, Ribbon>> = { period: 'period', periodLikely: 'period', fertile: 'fertile', ovulation: 'fertile' };
/** Month grid, Monday first. Runs of days join into one ribbon. */
export function MonthGrid({ month, today, mark, selected, onPick, lastDay }: {
  month: ISODate; today?: ISODate; mark?: (d: ISODate) => DayKind | null; selected?: ISODate | null; onPick?: (d: ISODate) => void; lastDay?: ISODate;
}) {
  const qs = useContext(LookContext) === 'qs';
  const { y: year, m } = parts(month);
  const blanks = (weekday(makeISO(year, m, 1)) + 6) % 7;
  const total = daysInMonth(year, m);
  const cells = Array.from({ length: Math.ceil((blanks + total) / 7) * 7 }, (_, i) => (i < blanks || i >= blanks + total ? null : makeISO(year, m, i - blanks + 1)));
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  return (
    <View style={{ marginHorizontal: -8, gap: qs ? 4 : 12 }}>
      <View style={{ flexDirection: 'row', marginBottom: 2 }} importantForAccessibility="no-hide-descendants">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => <T key={w} center c="ink3" style={{ flex: 1, fontSize: 14, lineHeight: 19.6 }}>{w}</T>)}
      </View>
      {weeks.map((week, n) => {
        const kinds = week.map((d) => { const k = d && mark?.(d); return (k && GROUP[k]) || null; });
        const runs: { kind: Exclude<Ribbon, null>; from: number; days: number }[] = [];
        kinds.forEach((k, i) => { if (!k) return; const last = runs.at(-1); if (last && last.kind === k && last.from + last.days === i) last.days++; else runs.push({ kind: k, from: i, days: 1 }); });
        return (
          <View key={n} style={{ flexDirection: 'row', height: 44 }}>
            {runs.map((r) => <View key={r.from} style={[{ position: 'absolute', top: 0, height: 44, borderRadius: 22, left: `${(r.from * 100) / 7}%`, width: `${(r.days * 100) / 7}%` }, r.kind === 'period' ? y.period : y.fertile]} />)}
            {week.map((date, i) => {
              if (!date) return <View key={i} style={{ flex: 1 }} />;
              const sel = date === selected; const now = !sel && date === today; const ov = !sel && !now && mark?.(date) === 'ovulation';
              const off = !!lastDay && date > lastDay;
              return (
                <Press key={i} scale={1} disabled={off} accessibilityLabel={fmtFull(date)} accessibilityState={{ selected: sel, disabled: off }} onPress={() => onPick?.(date)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  {(sel || now || ov) && <View style={[{ position: 'absolute', borderRadius: 22 }, sel ? y.sel : now ? y.today : y.ovulation]} />}
                  <T w={sel || now || ov ? 700 : 500} style={{ fontSize: 18, lineHeight: 25.2, color: sel ? '#fff' : off ? '#75688E' : color.ink }}>{parts(date).d}</T>
                </Press>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const y = StyleSheet.create({
  day: { width: 48, height: 48, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.5)' },
  now: { backgroundColor: color.sun, boxShadow: '0px 0px 0px 4px rgba(253,184,23,0.25), 0px 6px 16px rgba(226,150,0,0.45)' },
  week: { backgroundColor: '#fff', width: 58, height: 58, boxShadow: `0px 10px 22px -10px rgba(74,44,140,0.45), 0px 0px 0px 2px ${color.sun}` },
  period: { backgroundImage: 'linear-gradient(180deg, #F8D4CE, #F2C2BA)' },
  fertile: { backgroundColor: 'rgba(255,241,201,0.86)', borderWidth: 1.6, borderStyle: 'dashed', borderColor: color.amber },
  sel: { width: 44, height: 44, backgroundColor: color.violet },
  today: { width: 42, height: 42, backgroundColor: color.sun, boxShadow: '0px 0px 0px 4px rgba(253,184,23,0.28), 0px 8px 18px rgba(214,140,0,0.45)' },
  ovulation: { width: 34, height: 34, backgroundColor: '#fff', borderWidth: 2, borderColor: color.amber },
});

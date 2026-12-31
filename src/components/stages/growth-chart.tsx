import { View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { WHO } from '@/data/who';
import { chartMonths } from '@/lib/baby';
import type { Baby, GrowthMeasure } from '@/state/types';
import { color } from '@/styles/tokens';
import { font } from '@/ui';

const LEFT = 34, BOTTOM = 268, WIDE = 297;

/** The baby's own line over the WHO range (3rd to 97th) with the middle line dashed. */
export function GrowthChart({ baby, measure }: { baby: Baby; measure: GrowthMeasure }) {
  const me = baby.growth.filter((g) => g[measure] != null).sort((a, b) => a.date.localeCompare(b.date)).map((g) => ({ m: chartMonths(baby, g.date), v: g[measure]! })).filter((p) => p.m <= 36);
  const latest = me.at(-1)?.m ?? 0;
  const months = [9, 18, 36].find((n) => latest <= n - 1) ?? 36;
  const band = WHO[baby.chart][measure].slice(0, months + 1);
  const low = Math.min(band[0][0], ...me.map((p) => p.v));
  const high = Math.max(band.at(-1)![2], ...me.map((p) => p.v));
  const step = [1, 2, 5, 10, 20].find((s) => (high - low) / s <= 5) ?? 20;
  const base = Math.floor(low / step) * step;
  const ticks = Array.from({ length: Math.floor((high - base) / step) + 1 }, (_, i) => base + i * step);
  const scale = Math.min(224 / Math.max(step, ticks.at(-1)! - base), 252 / (high - base));
  const x = (m: number) => +(LEFT + (m * WIDE) / months).toFixed(1);
  const y = (v: number) => +(BOTTOM - (v - base) * scale).toFixed(1);
  const line = (points: [number, number][]) => points.map(([m, v], i) => `${i ? 'L' : 'M'}${x(m)} ${y(v)}`).join('');
  const range = `${line(band.map((b, i) => [i, b[2]]))}${band.map((b, i) => `L${x(i)} ${y(b[0])}`).reverse().join('')}Z`;
  const words = { fontFamily: font(500), fontSize: 14, fill: color.ink3 };
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${measure} from birth, ${me.length} measurements, over the WHO range`} style={{ width: '100%', maxWidth: 420, aspectRatio: 342 / 322, alignSelf: 'center' }}>
      <Svg width="100%" height="100%" viewBox="0 0 342 322">
        {ticks.map((t) => <Path key={t} d={`M${LEFT} ${y(t)}H${LEFT + WIDE}`} stroke={color.sky} />)}
        {ticks.map((t) => <SvgText key={t} x={24} y={y(t) + 5} textAnchor="end" {...words}>{t}</SvgText>)}
        {[0, 1, 2, 3].map((i) => <SvgText key={i} x={x((i * months) / 3)} y={294} textAnchor="middle" {...words}>{(i * months) / 3}</SvgText>)}
        <Path d={range} fill={color.violetSoft} opacity={0.42} />
        <Path d={line(band.map((b, i) => [i, b[1]]))} fill="none" stroke="#8E7AB8" strokeWidth={1.6} strokeDasharray="5 5" />
        <Path d={line(me.map((p) => [p.m, p.v]))} fill="none" stroke={color.violet} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        {me.slice(0, -1).map((p) => <Circle key={p.m} cx={x(p.m)} cy={y(p.v)} r={4.5} fill="#fff" stroke={color.violet} strokeWidth={2.5} />)}
        {me.slice(-1).map((p) => <Circle key={p.m} cx={x(p.m)} cy={y(p.v)} r={8} fill={color.sun} stroke="#fff" strokeWidth={2.5} />)}
        <SvgText x={182} y={316} textAnchor="middle" {...words}>Age in months</SvgText>
      </Svg>
    </View>
  );
}

import { useState } from 'react';
import { View } from 'react-native';
import { insideRange, type MeasureName, MEASURES } from '@/components/stages/baby-lists';
import { GrowthChart } from '@/components/stages/growth-chart';
import { NoBaby } from '@/components/stages/no-baby';
import { MomentPage } from '@/components/stages/parts';
import { fmtDayMonth } from '@/lib/dates';
import { useBaby } from '@/state/selectors';
import { color } from '@/styles/tokens';
import { Button, Fine, Key, Screen, Segments, T, Title, TopBar } from '@/ui';

/** D33 and F26 */
export default function Growth() {
  const baby = useBaby();
  const [name, setName] = useState<MeasureName>('Weight');
  if (!baby) return <NoBaby />;
  const foot = <Button icon="plus" href="/baby/growth-add">Add growth entry</Button>;
  if (!baby.growth.length) return <MomentPage pic="v-stages-5" back="/home" title={`Start ${baby.name}’s curve`} text="Add a weight or length from the last visit." foot={foot} />;
  const [key, unit] = MEASURES[name];
  const last = baby.growth.filter((g) => g[key] != null).sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  return (
    <Screen foot={foot}>
      <TopBar back="/home" />
      <Title>{`${baby.name}’s growth`}</Title>
      <Segments options={Object.keys(MEASURES)} value={name} onChange={(v) => setName(v as MeasureName)} />
      {last ? (
        <View>
          <T w={300} style={{ fontSize: 32, lineHeight: 36, letterSpacing: -0.96 }}>{`${last[key]} ${unit}`}</T>
          <T c="ink3" style={{ fontSize: 15, lineHeight: 18 }}>{`${fmtDayMonth(last.date)}, ${insideRange(baby, key, last.date, last[key]!) ? 'inside the WHO range' : 'outside the WHO range. Show this at your next visit.'}`}</T>
        </View>
      ) : <Fine>{`No ${name === 'Head' ? 'head size' : name.toLowerCase()} added yet.`}</Fine>}
      <GrowthChart baby={baby} measure={key} />
      <Key left items={[['today', 'Latest'], [{ backgroundColor: color.violetSoft }, `WHO range, ${baby.chart === 'girl' ? 'girls' : 'boys'}`]]} />
    </Screen>
  );
}

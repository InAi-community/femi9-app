import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { savedToast } from '@/components/sheets/after-save';
import type { ISODate } from '@/lib/dates';
import { startPeriod } from '@/state/actions';
import { get, update, useToday } from '@/state/store';
import { Button, MonthGrid, MonthHead, monthOf, Screen, showToast, Title, TopBar } from '@/ui';
import { useCycle } from '@/state/selectors';

/** "Another day" in the period sheet: pick the first day on a calendar. */
export default function PeriodDate() {
  const today = useToday();
  const c = useCycle();
  const [day, setDay] = useState<ISODate | null>(null);
  const [month, setMonth] = useState(monthOf(today));
  const save = () => {
    if (!day) return showToast({ text: 'Tap the day it started.', icon: 'cal' });
    const before = get().periods;
    startPeriod(day);
    if (router.canGoBack()) router.back(); else router.replace('/home');
    savedToast({ text: 'Period started', undo: () => update({ periods: before }) });
  };
  return (
    <Screen foot={<Button off={!day} onPress={save}>Save</Button>}>
      <TopBar back />
      <Title sub="Tap the first day of bleeding.">When did it start?</Title>
      <View><MonthHead month={month} onChange={(m) => m <= today && setMonth(m)} /><MonthGrid month={month} today={today} selected={day} lastDay={today} mark={(d) => (c.mark(d) === 'period' ? 'period' : null)} onPick={setDay} /></View>
    </Screen>
  );
}

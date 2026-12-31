import { router } from 'expo-router';
import { View } from 'react-native';
import { BigButton, RoundHead } from '@/components/stages/parts';
import { savedToast } from '@/components/sheets/after-save';
import { fmtDurationShort, fmtTime } from '@/lib/dates';
import { get, now, stamp, update, useApp, useNow } from '@/state/store';
import { Button, Fine, Screen, T, TextLink, TopBar } from '@/ui';

const minutesSince = (at: string, t: Date) => Math.max(0, Math.round((t.getTime() - new Date(at).getTime()) / 60_000));

/** D19 and D20. The count is saved at every tap, so closing the app loses nothing. */
export default function Kicks() {
  const run = useApp((s) => s.kickRun);
  const t = useNow(10_000);
  const stop = () => {
    const { kickRun, kicks } = get();
    if (!kickRun) return;
    if (!kickRun.count) return update({ kickRun: null });
    update({ kickRun: null, kicks: [...kicks, { at: kickRun.at, minutes: Math.max(1, minutesSince(kickRun.at, now())), count: kickRun.count }] });
    router.push('/pregnancy/kick-history');
    savedToast({ text: 'Count saved', undo: () => { update({ kicks, kickRun }); router.back(); } });
  };
  const stat = (value: string, label: string) => (
    <View style={{ alignItems: 'center' }}><T w={300} style={{ fontSize: 32, lineHeight: 36, letterSpacing: -0.96 }}>{value}</T><T c="ink3" style={{ fontSize: 14, lineHeight: 18 }}>{label}</T></View>
  );
  return (
    <Screen look="bg" foot={run && <Button kind="second" onPress={stop}>{run.count ? 'Stop and save' : 'Stop'}</Button>}>
      <TopBar back="/home" right={<TextLink href="/pregnancy/kick-history">History</TextLink>} />
      <RoundHead title="Count the kicks">{run ? 'Tap the circle each time you feel a kick, roll or flutter.' : 'Sit or lie on your side. Pick a time your baby is usually awake.'}</RoundHead>
      {run ? <>
        <BigButton value={String(run.count)} label={run.count === 1 ? 'kick' : 'kicks'} onPress={() => update((s) => (s.kickRun ? { kickRun: { ...s.kickRun, count: s.kickRun.count + 1 } } : {}))} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 56 }}>
          {stat(fmtDurationShort(minutesSince(run.at, t)), 'so far')}{stat(fmtTime(run.at.slice(11, 16)).replace(/ [ap]m$/, ''), 'started')}
        </View>
        <Fine center>If movements feel fewer or different from usual, call your doctor or hospital.</Fine>
      </> : <>
        <BigButton label="Start" onPress={() => update({ kickRun: { at: stamp(), count: 0 } })} />
        <Fine center>Tap once for each kick, roll or flutter.</Fine>
      </>}
    </Screen>
  );
}

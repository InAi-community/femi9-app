import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { MENOPAUSE_DAILY } from '@/data/lists';
import { restoreLog, saveLog } from '@/state/actions';
import { useApp, useToday } from '@/state/store';
import { color } from '@/styles/tokens';
import { Button, Chip, Icon, LockLine, Pic, Press, Screen, Section, Segments, T, toggleMany, useSheet } from '@/ui';
import { CheckedIn } from './shared';
import { savedToast } from '../sheets/after-save';

/** D44. The daily check-in: 7 symptoms from Femi9's research, the rest behind More. */
export function MenopauseHome() {
  const today = useToday();
  const { width } = useWindowDimensions();
  const s = useApp();
  const { open } = useSheet();
  const log = s.logs[today];
  // What was saved before she began, for Undo.
  const [start] = useState(log);
  const symptoms = log?.symptoms ?? [];
  const extra = symptoms.filter((x) => !MENOPAUSE_DAILY.includes(x)).length;
  const save = () => {
    saveLog(today, { symptoms, affect: log?.affect ?? 'Somewhat' });
    savedToast({ undo: () => restoreLog(today, start), retry: save });
  };
  return (
    <Screen tab="Home" under={<>
      <Pic name="menopause-fade" fit="cover" alt="A lavender moon above evening clouds" style={{ position: 'absolute', right: -0.16 * width, top: 0, width: width * 1.216, height: width * 0.912 }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 330, backgroundImage: 'linear-gradient(90deg, rgba(236,226,253,0.92), rgba(236,226,253,0.78) 42%, rgba(236,226,253,0) 72%)' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 196, height: 134, backgroundImage: 'linear-gradient(180deg, rgba(228,216,251,0), #E4D8FB)' }} />
    </>}>
      <View style={{ paddingTop: 8 }}>
        <T style={{ fontSize: 18, lineHeight: 25 }}>{`Hello, ${s.profile.name}`}</T>
        <T v="hero" accessibilityRole="header" style={{ lineHeight: 46, marginTop: 8 }}>{'How are\nyou today?'}</T>
      </View>
      <View style={{ marginTop: 44, gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {MENOPAUSE_DAILY.map((x) => <Chip key={x} wide label={x} on={symptoms.includes(x)} onPress={() => saveLog(today, { symptoms: toggleMany(symptoms, x) })} />)}
        </View>
        <Button kind="text" onPress={() => open('meno-more')}>{extra ? `More symptoms (${extra})` : 'More symptoms'}</Button>
      </View>
      <Section title="How much did this affect your day?"><Segments strong options={['A little', 'Somewhat', 'A lot']} value={log?.affect ?? 'Somewhat'} onChange={(affect) => saveLog(today, { affect })} /></Section>
      <Press onPress={() => open('bleeding')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 60, borderRadius: 30, borderWidth: 1.7, borderColor: color.period, backgroundColor: '#FFF8F6', paddingHorizontal: 20 }}>
        <Icon name="drop" c="period" /><T v="rowTitle" style={{ flex: 1 }}>{log?.bleeding ? `Bleeding: ${log.bleeding}` : 'Log bleeding or spotting'}</T><Icon name="next" small />
      </Press>
      <View style={{ gap: 18 }}><Button onPress={save}>Save check-in</Button><LockLine /></View>
      <CheckedIn />
    </Screen>
  );
}

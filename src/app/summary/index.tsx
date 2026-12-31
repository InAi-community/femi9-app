import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Banner, Button, Note, Rows, Screen, Section, Segments, SwitchRow, Title, TopBar, showToast, useFrameUi } from '@/ui';

const MONTHS = ['1 month', '3 months', '6 months'];

/** C19, and "out of space" when the last try failed. */
export default function ActivitySummary() {
  const { failed } = useLocalSearchParams<{ failed?: string }>();
  const full = useFrameUi()('full', !!failed);
  const [months, setMonths] = useState(MONTHS[1]);
  const [cycle, setCycle] = useState(true);
  const [symptoms, setSymptoms] = useState(true);
  const [mood, setMood] = useState(false);
  const nothing = !cycle && !symptoms && !mood;
  const make = () => {
    if (nothing) return showToast({ text: 'Turn on at least one thing.', icon: 'alert' });
    router.setParams({ failed: undefined });
    router.push(`/summary/preview?months=${parseInt(months, 10)}&show=${[cycle && 'cycle', symptoms && 'symptoms', mood && 'mood'].filter(Boolean).join('-')}`);
  };
  return (
    <Screen foot={<Button off={nothing} onPress={make}>{full ? 'Try again' : 'Make my summary'}</Button>}>
      <TopBar back="/track" />
      <Title sub="One PDF to keep, or to show your doctor.">Your activity summary</Title>
      {full && <Banner warn icon="alert">Your phone is out of space. Free up 5 MB and try again.</Banner>}
      <Segments options={MONTHS} value={months} onChange={setMonths} />
      <Section title="What goes in">
        <Rows>
          <SwitchRow title="Cycle dates and lengths" on={cycle} onChange={setCycle} />
          <SwitchRow title="Symptoms" on={symptoms} onChange={setSymptoms} />
          <SwitchRow title="Mood" on={mood} onChange={setMood} />
        </Rows>
      </Section>
      {!full && <Note title="This file has your health data">Share it only with someone you trust.</Note>}
    </Screen>
  );
}

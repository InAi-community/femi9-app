import { useState } from 'react';
import { savedToast } from '@/components/sheets/after-save';
import { DOCTOR_SIGNS } from '@/data/content';
import { babyWeeks } from '@/lib/baby';
import { restoreLog, saveLog } from '@/state/actions';
import { useApp, useToday } from '@/state/store';
import type { Mood } from '@/state/types';
import { Button, goUp, MoodPicker, Note, Row, Rows, Screen, Section, Segments, Title, TopBar, useFrameUi } from '@/ui';

/** D40. Her own body, counted from her youngest baby's birth. */
export default function Recovery() {
  const ui = useFrameUi();
  const today = useToday();
  const { babies, logs } = useApp();
  const before = logs[today];
  const none = before?.sleep || before?.pain ? 'None' : '';
  const [mood, setMood] = useState<Mood | undefined>(ui('mood', before?.mood));
  const [sleep, setSleep] = useState(ui('sleep', before?.sleep ?? ''));
  const [bleeding, setBleeding] = useState(ui('bleeding', before?.bleeding ?? none));
  const [pain, setPain] = useState(ui('pain', before?.pain ?? ''));
  const born = babies.map((b) => b.dob).sort().at(-1);
  const week = born ? babyWeeks(born, today) : null;
  // TODO(medical): Femi9's doctor confirms these lines.
  const line = week === null ? 'A minute a day is enough.' : `Week ${week}. ${week < 6 ? 'Go easy on yourself. Healing takes time.' : 'Your period may come back around now, or later if you breastfeed. Both are common.'}`;
  const empty = !mood && !sleep && !bleeding && !pain;
  const save = () => {
    if (empty) return;
    // "None" is not kept as bleeding, so it never counts as a day she bled.
    saveLog(today, { mood, sleep: sleep || undefined, bleeding: bleeding && bleeding !== 'None' ? bleeding : undefined, pain: pain || undefined });
    goUp('/home');
    savedToast({ undo: () => restoreLog(today, before) });
  };
  return (
    <Screen>
      <TopBar back="/home" />
      <Title sub={line}>Your recovery</Title>
      <Section title="How are you today?"><MoodPicker value={mood} onChange={setMood} /></Section>
      <Section title="Sleep last night"><Segments options={['Under 4 h', '4 to 6 h', 'Over 6 h']} value={sleep} onChange={setSleep} /></Section>
      <Section title="Bleeding"><Segments options={['None', 'Light', 'Heavy']} value={bleeding} onChange={setBleeding} /></Section>
      {bleeding === 'Heavy' && <Note title="Go to the nearest hospital now if">{`${DOCTOR_SIGNS[0].replace('You soak', 'you soak')}, or you feel faint.`}</Note>}
      <Section title="Pain"><Segments options={['None', 'Some', 'A lot']} value={pain} onChange={setPain} /></Section>
      <Rows><Row title="Mood check" sub="3 short questions" href="/baby/mood" /></Rows>
      <Note title="Low for more than two weeks?">Please talk to your doctor. You don’t have to wait for a check-up.</Note>
      <Button off={empty} onPress={save}>Save</Button>
    </Screen>
  );
}

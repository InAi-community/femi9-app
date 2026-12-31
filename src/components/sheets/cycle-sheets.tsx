import { useState } from 'react';
import { LOG_TIPS, SYMPTOMS_ALL, SYMPTOMS_SHORT } from '@/data/lists';
import { LINKS, STAGES } from '@/data/stages';
import { addDays } from '@/lib/dates';
import { useCycle } from '@/state/selectors';
import { endPeriod, restoreLog, saveLog, startPeriod } from '@/state/actions';
import { get, today as todayNow, update, useApp, useToday } from '@/state/store';
import type { DayLog } from '@/state/types';
import {
  Button, Chips, Field, FlowPicker, follow, LockLine, MoodPicker, Options, Row, Rows, Section, Sheet, T, useFrameUi, useSheet,
} from '@/ui';
import { savedToast } from './after-save';

/** C6 and C7: Log today, and the full symptom list behind More. Nothing is kept until Save. */
export function LogSheet({ view }: { view: 'log' | 'symptoms' }) {
  const { open, close } = useSheet();
  const today = useToday();
  const before = useApp((s) => s.logs[today]);
  const cycle = useCycle();
  const ui = useFrameUi();
  const [draft, setDraft] = useState<DayLog>(ui('log', before ?? {}));
  const set = (p: DayLog) => setDraft((d) => ({ ...d, ...p }));
  const symptoms = draft.symptoms ?? [];

  const save = () => {
    saveLog(today, draft);
    // Logging a flow outside a period means it has started.
    if (draft.flow && draft.flow !== 'None' && !cycle.onPeriod && cycle.day > 10) startPeriod(today);
    const tip = symptoms.find((s) => LOG_TIPS[s] && !before?.symptoms?.includes(s));
    if (tip) open('log-tip', { for: tip });
    else { close(); savedToast({ undo: () => restoreLog(today, before), retry: save }); }
  };

  if (view === 'symptoms') {
    return (
      <Sheet title="Symptoms" onClose={() => open('log')} actions={<Button onPress={() => open('log')}>Done</Button>}>
        <Chips options={SYMPTOMS_ALL} value={symptoms} onChange={(x) => set({ symptoms: x })} />
        <Field label="Add a note" placeholder="Optional" value={draft.note ?? ''} maxLength={300} onChange={(note) => set({ note })} />
      </Sheet>
    );
  }
  return (
    <Sheet tall={92} title="Log today" sub={cycle.hasData && <T c="ink3" style={{ fontSize: 15, lineHeight: 20, marginTop: 2 }}>{`Day ${cycle.day}`}</T>}
      actions={<><LockLine /><Button onPress={save}>Save</Button></>}>
      <Section title="Period flow"><FlowPicker value={draft.flow} onChange={(flow) => set({ flow })} /></Section>
      <Section title="Symptoms"><Chips options={SYMPTOMS_SHORT} value={symptoms} onChange={(x) => set({ symptoms: x })} more={() => open('symptoms')} /></Section>
      <Section title="Mood"><MoodPicker value={draft.mood} onChange={(mood) => set({ mood })} /></Section>
    </Sheet>
  );
}

/** C9 */
export function LogTipSheet() {
  const { param, close, leave } = useSheet();
  const tip = LOG_TIPS[param('for') ?? 'Tired'] ?? LOG_TIPS.Tired;
  return (
    <Sheet title={tip.title} sub={tip.text} actions={<>
      <Button onPress={() => { close(); savedToast(); }}>Got it</Button>
      <Button kind="text" onPress={() => leave(`/articles/${tip.article}`)}>Read more</Button>
    </>} />
  );
}

/** C10 */
export function PeriodStartSheet() {
  const { close, leave } = useSheet();
  const today = useToday();
  const [when, setWhen] = useState('Today');
  const save = () => {
    const before = get().periods;
    startPeriod(when === 'Today' ? today : addDays(today, -1));
    close();
    savedToast({ text: 'Period started', undo: () => update({ periods: before }) });
  };
  return (
    <Sheet title="When did it start?" actions={<Button onPress={save}>Save</Button>}>
      <Options options={['Today', 'Yesterday']} value={when} onChange={setWhen} />
      <Rows><Row icon="cal" title="Another day" onPress={() => leave('/period-date')} /></Rows>
    </Sheet>
  );
}
/** C11 and D3 */
export function PeriodEndSheet() {
  const { close } = useSheet();
  const today = useToday();
  const teen = useApp((s) => s.stage === 'teen');
  const names = teen ? ['Yes, today', 'Yes, yesterday'] : ['Today', 'Yesterday'];
  const [when, setWhen] = useState(names[0]);
  const save = () => {
    const before = get().periods;
    endPeriod(when === names[0] ? today : addDays(today, -1));
    close();
    savedToast({ text: 'Period ended', undo: () => update({ periods: before }) });
  };
  return (
    <Sheet title="Did your period end?" actions={<><Button onPress={save}>Save</Button><Button kind="text" onPress={close}>Not yet</Button></>}>
      <Options options={names} value={when} onChange={setWhen} />
    </Sheet>
  );
}

/** D11 */
export function PregnancyTestSheet() {
  const { close, leave } = useSheet();
  const [result, setResult] = useState<string | null>(useFrameUi()('test', null));
  const save = () => {
    if (!result) return;
    update((s) => ({ tests: [...s.tests, { date: todayNow(), kind: 'pregnancy', result }] }));
    if (result === 'Positive') leave('/planning/positive');
    else if (result === 'Negative') leave('/planning/negative');
    else { close(); savedToast({ text: 'Saved. You can test again in a day or two.' }); }
  };
  return (
    <Sheet title="What did the test show?" actions={<Button off={!result} onPress={save}>Save</Button>}>
      <Options options={['Positive', 'Negative', 'I’m not sure']} value={result} onChange={setResult} />
    </Sheet>
  );
}

/** C25: Shop and the diaper size button. Adults only. */
export function LeavingSheet({ to }: { to: 'leaving' | 'diaper-size' }) {
  const { close } = useSheet();
  const stage = useApp((s) => s.stage);
  const site = to === 'diaper-size' ? 'lumi9.com' : STAGES[stage ?? 'wellness'].site;
  const link = to === 'diaper-size' ? LINKS.diaperSize : site === 'lumi9.com' ? LINKS.lumi9 : LINKS.femi9;
  return (
    <Sheet title="You are leaving the app to visit our website" sub="Nothing you log here is sent to the website." actions={<>
      <Button onPress={() => { follow(link); close(); }}>Open {site}</Button>
      <Button kind="text" onPress={close}>Stay here</Button>
    </>} />
  );
}

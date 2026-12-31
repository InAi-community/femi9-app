import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { savedToast } from '@/components/sheets/after-save';
import { SYMPTOMS_ALL, SYMPTOMS_TEEN } from '@/data/lists';
import { diffDays, fmtFull, type ISODate } from '@/lib/dates';
import { deleteLog, restoreLog, saveLog, startPeriod } from '@/state/actions';
import { hasLog, useCycle } from '@/state/selectors';
import { get, update, useApp } from '@/state/store';
import type { DayLog } from '@/state/types';
import { Button, Chips, Field, FlowPicker, MoodPicker, Screen, Section, Sheet, showToast, Title, TopBar, useFrameUi, useSheet } from '@/ui';

const SHORT = ['Cramps', 'Bloating', 'Headache', 'Tired'];
const isDate = (d?: string): d is ISODate => !!d && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));

/** C17 and C18: one past day. Opens from History, the calendar and the day row. */
export default function Day() {
  const c = useCycle();
  const { date: asked } = useLocalSearchParams<{ date?: string }>();
  const date = isDate(asked) && asked <= c.today ? asked : c.today;
  return <DayForm key={date} date={date} />;
}

function DayForm({ date }: { date: ISODate }) {
  const c = useCycle();
  const before = useApp((s) => s.logs[date]);
  const { periods, stage } = useApp();
  const teen = stage === 'teen';
  const { name, open, close } = useSheet();
  const [draft, setDraft] = useState<DayLog>(useFrameUi()('log', before ?? {}));
  const set = (p: DayLog) => setDraft((d) => ({ ...d, ...p }));
  const symptoms = draft.symptoms ?? [];
  const exists = hasLog(before);

  const start = [...periods].map((p) => p.start).filter((s) => s <= date).sort().at(-1);
  const n = start ? diffDays(start, date) + 1 : 0;
  const line = !n || n > 60 ? undefined : c.mark(date) === 'period' ? `Day ${n} of your period` : `Day ${n} of your cycle`;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/history'));

  const save = () => {
    if (!hasLog(draft)) return showToast({ text: 'Pick at least one thing to save.', icon: 'alert' });
    const was = get().periods;
    saveLog(date, draft);
    // Bleeding far from any period she told us about is a period we didn't know of.
    if (draft.flow && draft.flow !== 'None' && !was.some((p) => Math.abs(diffDays(p.start, date)) <= 14)) startPeriod(date);
    back();
    savedToast({ text: 'Changes saved', undo: () => { restoreLog(date, before); update({ periods: was }); }, retry: save });
  };
  const remove = () => { deleteLog(date); close(); back(); showToast({ text: 'Log deleted', icon: 'trash' }); };

  return (
    <>
      <Screen foot={<><Button onPress={save}>{exists ? 'Save changes' : 'Save'}</Button>{exists && <Button kind="textDanger" onPress={() => open('delete')}>Delete this log</Button>}</>}>
        <TopBar back={back} />
        <Title sub={line}>{fmtFull(date)}</Title>
        <Section title="Period flow"><FlowPicker value={draft.flow} onChange={(flow) => set({ flow })} /></Section>
        <Section title={teen ? 'Anything bothering you?' : 'Symptoms'}><Chips options={teen ? SYMPTOMS_TEEN : SHORT} value={symptoms} onChange={(x) => set({ symptoms: x })} more={teen ? undefined : () => open('more')} /></Section>
        {!teen && <Section title="Mood"><MoodPicker value={draft.mood} onChange={(mood) => set({ mood })} /></Section>}
      </Screen>
      {name === 'more' && (
        <Sheet title="Symptoms" actions={<Button onPress={close}>Done</Button>}>
          <Chips options={SYMPTOMS_ALL} value={symptoms} onChange={(x) => set({ symptoms: x })} />
          <Field label="Add a note" placeholder="Optional" value={draft.note ?? ''} maxLength={300} onChange={(note) => set({ note })} />
        </Sheet>
      )}
      {name === 'delete' && (
        <Sheet firm title="Delete this log?" sub={`${fmtFull(date)}. You can’t undo this, and your averages may change.`}
          actions={<><Button kind="danger" onPress={remove}>Delete</Button><Button kind="second" onPress={close}>Keep it</Button></>} />
      )}
    </>
  );
}

import { useState } from 'react';
import { View } from 'react-native';
import { MENOPAUSE_MORE, SYMPTOMS_TEEN } from '@/data/lists';
import { diffDays, fmtDuration, minutesBetween, toHM } from '@/lib/dates';
import { sortPeriods } from '@/lib/cycle';
import { numberIn } from '@/lib/validate';
import { logBaby, restoreLog, saveLog } from '@/state/actions';
import { useBaby } from '@/state/selectors';
import { get, now, update, useApp, useToday } from '@/state/store';
import type { AppState, BabyLog, DayLog } from '@/state/types';
import { Button, Chips, Field, Fine, FlowPicker, Lead, LockLine, Options, Section, Segments, Sheet, T, TimeField, useFrameUi, useSheet } from '@/ui';
import { savedToast } from './after-save';

/** D4: flow and problems only. Nothing about fertility. */
export function TeenLogSheet() {
  const { close } = useSheet();
  const today = useToday();
  const before = useApp((s) => s.logs[today]);
  const [draft, setDraft] = useState<DayLog>(useFrameUi()('log', before ?? {}));
  const save = () => { saveLog(today, draft); close(); savedToast({ undo: () => restoreLog(today, before), retry: save }); };
  return (
    <Sheet title="How is today?" actions={<Button onPress={save}>Save</Button>}>
      <Section title="Flow"><FlowPicker value={draft.flow} onChange={(flow) => setDraft({ ...draft, flow })} /></Section>
      <Section title="Anything bothering you?"><Chips options={SYMPTOMS_TEEN} value={draft.symptoms ?? []} onChange={(symptoms) => setDraft({ ...draft, symptoms })} /></Section>
    </Sheet>
  );
}

/** D9 */
export function OvulationTestSheet() {
  const { close } = useSheet();
  const today = useToday();
  const [result, setResult] = useState<string | null>(useFrameUi()('test', null));
  const save = () => {
    if (!result) return;
    const before = get().tests;
    update({ tests: [...before.filter((t) => !(t.kind === 'ovulation' && t.date === today)), { date: today, kind: 'ovulation', result }] });
    close();
    savedToast({ undo: () => update({ tests: before }) });
  };
  return (
    <Sheet tall={210} title="Ovulation test" actions={<><LockLine /><Button off={!result} onPress={save}>Save</Button></>}>
      <Lead style={{ marginTop: -14, marginBottom: -2 }}>What did today’s test show?</Lead>
      <Options options={[{ label: 'Positive', hint: 'Two clear lines, or a smiley' }, { label: 'Negative', hint: 'One line, or a faint second line' }, 'I’m not sure']} value={result} onChange={setResult} />
    </Sheet>
  );
}

/** D22: daily, from week 28. "Less than usual" goes straight to the danger signs. */
export function MovementSheet() {
  const { close, leave } = useSheet();
  const today = useToday();
  const [answer, setAnswer] = useState<string | null>(useFrameUi()('movement', null));
  const save = () => {
    if (!answer) return;
    update((s) => ({ movement: [...s.movement.filter((m) => m.date !== today), { date: today, answer }] }));
    if (answer === 'Less than usual') return leave('/pregnancy/doctor');
    close();
    savedToast();
  };
  return (
    <Sheet title="Has your baby moved as usual today?" actions={<Button off={!answer} onPress={save}>Save</Button>}>
      <Options options={['Yes, as usual', 'Less than usual', 'Not yet today']} value={answer}
        onChange={(a) => { setAnswer(a); if (a === 'Less than usual') { update((s) => ({ movement: [...s.movement, { date: today, answer: a }] })); leave('/pregnancy/doctor'); } }} />
    </Sheet>
  );
}

/** D29 to D32: one small sheet for each thing a baby does. */
export function BabySheet({ kind }: { kind: BabyLog['kind'] }) {
  const { close } = useSheet();
  const today = useToday();
  const baby = useBaby();
  const ui = useFrameUi();
  const hm = toHM(now());
  const [from, setFrom] = useState(ui('from', hm));
  const [to, setTo] = useState(ui('to', hm));
  const [type, setType] = useState<string | null>(ui('type', kind === 'feed' ? 'Bottle' : null));
  const [amount, setAmount] = useState(ui('amount', ''));
  const [error, setError] = useState('');
  const minutes = minutesBetween(from, to);
  const save = () => {
    if (kind === 'sleep' && minutes === 0) return setError('Set when the sleep began and ended.');
    if ((kind === 'diaper' || kind === 'cry') && !type) return;
    if (kind === 'feed' && amount && !numberIn(amount, 1, 500)) return setError('Between 1 and 500 ml.');
    const before = get().babyLogs;
    logBaby({
      kind, date: today, time: kind === 'sleep' ? from : kind === 'feed' ? from : hm, type: type ?? undefined,
      minutes: kind === 'sleep' ? minutes : undefined, amount: kind === 'feed' && type === 'Bottle' && amount ? Number(amount) : undefined,
    });
    close();
    savedToast({ undo: () => update({ babyLogs: before }) });
  };
  const name = baby?.name ?? 'Baby';
  const title = { sleep: `${name}’s sleep`, feed: `${name}’s feed`, diaper: 'Diaper change', cry: 'Crying' }[kind];
  return (
    <Sheet title={title} actions={<Button off={(kind === 'diaper' || kind === 'cry') && !type} onPress={save}>Save</Button>}>
      {kind === 'sleep' && <>
        <View style={{ flexDirection: 'row', gap: 14 }}><TimeField style={{ flex: 1 }} label="Fell asleep" value={from} onChange={setFrom} /><TimeField style={{ flex: 1 }} label="Woke up" value={to} onChange={setTo} /></View>
        <T v="rowTitle" c={error && !minutes ? 'alert' : 'ink'}>{error && !minutes ? error : fmtDuration(minutes)}</T>
      </>}
      {kind === 'feed' && <>
        <Segments options={['Breast', 'Bottle', 'Solids']} value={type!} onChange={setType} />
        <View style={{ gap: 24 }}>
          <TimeField label="Time" value={from} onChange={setFrom} />
          {type === 'Bottle' && <Field label="Amount, ml" mode="numeric" placeholder="Optional" value={amount} error={error} onChange={(v) => { setAmount(v); setError(''); }} />}
        </View>
      </>}
      {kind === 'diaper' && <Options options={['Wet', 'Dirty', 'Both']} value={type} onChange={setType} />}
      {kind === 'cry' && <><Options options={['A few minutes', 'About half an hour', 'An hour or more']} value={type} onChange={setType} /><Fine>If the crying sounds unusual or won’t stop, call your doctor.</Fine></>}
    </Sheet>
  );
}

/** D45 */
export function MenoMoreSheet() {
  const { close } = useSheet();
  const today = useToday();
  const log = useApp((s) => s.logs[today]);
  const all = log?.symptoms ?? [];
  return (
    <Sheet title="More symptoms" actions={<Button onPress={close}>Done</Button>}>
      <Chips options={MENOPAUSE_MORE} value={all.filter((x) => MENOPAUSE_MORE.includes(x))}
        onChange={(v) => saveLog(today, { symptoms: [...all.filter((x) => !MENOPAUSE_MORE.includes(x)), ...v] })} />
    </Sheet>
  );
}

/** Any bleeding after 12 months without a period always shows "Please contact a doctor". */
export function bleedingNeedsDoctor(s: AppState, date: string) {
  if (s.answers['meno-last'] === 'More than a year ago') return true;
  const last = sortPeriods(s.periods).at(-1);
  const bled = Object.entries(s.logs).filter(([d, l]) => d < date && l.bleeding).map(([d]) => d).sort().at(-1);
  const latest = [last?.end ?? last?.start, bled].filter((d): d is string => !!d).sort().at(-1);
  return !!latest && diffDays(latest, date) >= 365;
}
/** D46 */
export function BleedingSheet() {
  const { close, leave } = useSheet();
  const today = useToday();
  const [amount, setAmount] = useState<string | null>(useFrameUi()('bleeding', null));
  const save = () => {
    if (!amount) return;
    const before = get().logs[today];
    const alarm = bleedingNeedsDoctor(get(), today);
    saveLog(today, { bleeding: amount });
    if (alarm) return leave('/menopause/doctor');
    close();
    savedToast({ undo: () => restoreLog(today, before) });
  };
  return (
    <Sheet title="How much bleeding?" actions={<Button off={!amount} onPress={save}>Save</Button>}>
      <Options options={['Spotting', 'Light', 'Medium', 'Heavy']} value={amount} onChange={setAmount} />
    </Sheet>
  );
}

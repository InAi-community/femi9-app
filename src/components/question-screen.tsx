import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { FLOWS, progressOf, QUESTIONS } from '@/data/questions';
import { addDays, addMonths, fmtLong, type ISODate } from '@/lib/dates';
import { dueDateError } from '@/lib/validate';
import { finishQuestions, saveAnswer } from '@/state/actions';
import { update, useApp, useToday } from '@/state/store';
import { color } from '@/styles/tokens';
import type { Answer, StageId } from '@/state/types';
import {
  Button, DateField, ErrorLine, Field, MonthGrid, MonthHead, monthOf, Option, Options, pick as pickDate, Screen, Stepper, T, Title, toggleMany, TopBar,
} from '@/ui';

const stageOf = (id: string) => (Object.keys(FLOWS) as StageId[]).find((s) => FLOWS[s].includes(id))!;
type Fields = Record<string, string>;
const asFields = (a: Answer): Fields => (a && typeof a === 'object' && !Array.isArray(a) ? a : {});

/**
 * One question per screen, for all six stages. What it asks lives in data/questions.ts.
 * Every answer is saved as she goes, so she can stop and carry on later.
 */
export function QuestionScreen({ id }: { id: string }) {
  const today = useToday();
  const { answers, stage: current, babies } = useApp();
  const q = QUESTIONS[id];
  const stage = stageOf(id);
  const flow = FLOWS[stage];
  const at = flow.indexOf(id);
  const { n, of } = progressOf(stage, id);
  const saved = answers[id] ?? null;
  const [value, setValue] = useState<Answer>(saved ?? (q.kind === 'number' ? q.range!.default : null));
  const [month, setMonth] = useState<ISODate>(() => {
    const base = typeof saved === 'string' && q.kind === 'date' ? saved : today;
    return monthOf(base);
  });
  const [error, setError] = useState('');
  useEffect(() => { update({ quiz: { stage, question: id } }); }, [stage, id]);

  const next = (answer: Answer) => {
    saveAnswer(id, answer);
    if (id === 'preg-confirm' && answer === 'Not yet') return router.push('/suggest/doctor');
    if (id === 'goals' && Array.isArray(answer) && answer.includes('Plan a pregnancy')) {
      finishQuestions(stage);
      return router.push('/suggest/planning');
    }
    if (at + 1 < flow.length) return router.push(`/questions/${flow[at + 1]}`);
    finishQuestions(stage);
    router.push(stage === 'menopause' ? '/menopause/result' : '/all-set');
  };
  const tryNext = () => {
    const f = asFields(value);
    if (q.kind === 'babyBirth' && !f.dob) return setError('Please add the date of birth, or do this later.');
    if (q.kind === 'dueDate' && f.choice && !f.date) return setError('Please pick the date.');
    if (q.kind === 'dueDate' && f.choice === 'doctor') { const e = dueDateError(f.date, today); if (e) return setError(e); }
    if (q.kind === 'babySize' && Object.values(f).some((x) => x && !Number(x))) return setError('Numbers only, like 3.1');
    if (value === null || (Array.isArray(value) && !value.length)) return setError(q.kind === 'date' ? 'Pick a day, or use the link below.' : 'Pick an answer, or use the link below.');
    next(value);
  };
  const pick = (v: Answer) => { setValue(v); setError(''); };
  const setField = (k: string) => (v: string) => pick({ ...asFields(value), [k]: v });
  const f = asFields(value);
  /** Marks the choice, then opens the phone's date picker for it. */
  const due = (choice: string, label: string, min: ISODate, max: ISODate) => {
    const date = f.choice === choice ? f.date : '';
    pick({ choice, date });
    pickDate({ type: 'date', label, value: date, min, max, onChange: (d) => pick({ choice, date: d }) });
  };

  const back = at > 0 ? `/questions/${flow[at - 1]}` : current && current !== stage ? '/stage/change' : stage === 'teen' ? '/teen/parent-code' : babies.length ? '/baby/profiles' : '/stage';
  const last = at + 1 === flow.length;
  return (
    <Screen look="qs" foot={<><Button off={value === null || (Array.isArray(value) && !value.length)} onPress={tryNext}>{last ? 'Finish' : 'Next'}</Button><Button kind="text" onPress={() => next(null)}>{q.skip}</Button></>}>
      <TopBar back={back} middle={
        <View accessible accessibilityLabel={`Question ${n} of ${of}`} style={{ flex: 1, flexDirection: 'row', gap: 6, marginLeft: 8, marginRight: 18 }}>
          {Array.from({ length: of }, (_, i) => <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i < n ? color.violet : 'rgba(106,72,184,0.2)' }} />)}
        </View>
      } right={<T w={600} c="ink3" style={{ fontSize: 15, lineHeight: 21, minWidth: 44, textAlign: 'right' }}>{`${n} of ${of}`}</T>} />
      <Title sub={q.help}>{q.title}</Title>

      {q.kind === 'one' && <Options options={q.choices!} value={value as string | null} onChange={pick} />}
      {q.kind === 'many' && (
        <View style={{ gap: 12 }}>{q.choices!.map((c) => {
          const list = Array.isArray(value) ? value : [];
          return <Option key={c.label} {...c} on={list.includes(c.label)} onPress={() => pick(toggleMany(list, c.label, q.none))} />;
        })}</View>
      )}
      {q.kind === 'number' && <Stepper value={value as number} min={q.range!.min} max={q.range!.max} unit={q.unit!} note={q.note} onChange={pick} />}
      {q.kind === 'date' && (
        <View>
          <MonthHead month={month} onChange={(m) => m <= today && setMonth(m)} />
          <MonthGrid month={month} selected={(value as string | null) ?? null} lastDay={today} onPick={pick} />
        </View>
      )}
      {q.kind === 'babyBirth' && (
        <View style={{ gap: 24 }}>
          <Field label="Baby’s name" value={f.name ?? ''} maxLength={30} onChange={setField('name')} />
          <DateField label="Date of birth" value={f.dob ?? ''} min={addMonths(today, -36)} max={today} onChange={setField('dob')} />
        </View>
      )}
      {q.kind === 'babySize' && (
        <View style={{ gap: 24 }}>
          <Field label="Weight, kg" mode="decimal" placeholder="Optional" value={f.weight ?? ''} onChange={setField('weight')} />
          <Field label="Length, cm" mode="decimal" placeholder="Optional" value={f.length ?? ''} onChange={setField('length')} />
          <Field label="Head size, cm" mode="decimal" placeholder="Optional" value={f.head ?? ''} onChange={setField('head')} />
        </View>
      )}
      {q.kind === 'dueDate' && (
        <View style={{ gap: 12 }}>
          <Option label="Yes, from my doctor" hint={f.choice === 'doctor' && f.date ? fmtLong(f.date) : 'Tap to pick the date'} on={f.choice === 'doctor'}
            onPress={() => due('doctor', 'Due date', today, addDays(today, 280))} />
          <Option label="No, use my last period" hint={f.choice === 'period' && f.date ? `It started ${fmtLong(f.date)}` : 'We’ll work it out'} on={f.choice === 'period'}
            onPress={() => due('period', 'First day of your last period', addDays(today, -300), today)} />
        </View>
      )}
      {error && <ErrorLine>{error}</ErrorLine>}
    </Screen>
  );
}

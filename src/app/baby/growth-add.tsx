import { useState } from 'react';
import { View } from 'react-native';
import { looksWrong } from '@/components/stages/baby-lists';
import { NoBaby } from '@/components/stages/no-baby';
import { savedToast } from '@/components/sheets/after-save';
import { chartMonths } from '@/lib/baby';
import { babyWeightQuestion } from '@/lib/validate';
import { updateBaby } from '@/state/actions';
import { useBaby } from '@/state/selectors';
import { useToday } from '@/state/store';
import { Button, DateField, Field, goUp, Screen, Title, TopBar, useFrameUi } from '@/ui';

/** D34 and F29. A surprising weight gets a question, never a block. */
export default function AddGrowth() {
  const ui = useFrameUi();
  const today = useToday();
  const baby = useBaby();
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState(ui('weight', ''));
  const [length, setLength] = useState(ui('length', ''));
  const [head, setHead] = useState('');
  const [asked, setAsked] = useState(ui('asked', false));
  const [tried, setTried] = useState(false);
  if (!baby) return <NoBaby />;
  const kg = Number(weight);
  const badWeight = !!weight && !(kg > 0);
  const question = weight && !badWeight ? babyWeightQuestion(kg, chartMonths(baby, date), baby.chart) : null;
  const empty = !weight && !length && !head;
  const badLength = looksWrong(baby, 'length', date, length);
  const badHead = looksWrong(baby, 'head', date, head);
  const off = empty || badWeight || !!badLength || !!badHead;
  const save = (w: string) => {
    if (off) return setTried(true);
    const before = baby.growth;
    const n = (s: string) => (s ? Number(s) : undefined);
    const now = Object.fromEntries(Object.entries({ weight: n(w), length: n(length), head: n(head) }).filter(([, v]) => v !== undefined));
    updateBaby(baby.id, (b) => ({ growth: [...b.growth.filter((g) => g.date !== date), { ...b.growth.find((g) => g.date === date), date, ...now }] }));
    goUp('/baby/growth');
    savedToast({ text: 'Growth saved', undo: () => updateBaby(baby.id, () => ({ growth: before })) });
  };
  const doubt = asked && question;
  return (
    <Screen foot={doubt ? <>
      <Button onPress={() => { if (question.guess) save(String(question.guess)); else { setWeight(''); setAsked(false); } }}>{question.guess ? `Use ${question.guess} kg` : 'Change it'}</Button>
      <Button kind="text" onPress={() => save(weight)}>{`Keep ${weight}`}</Button>
    </> : <Button off={off} onPress={() => (question && !off ? setAsked(true) : save(weight))}>Save</Button>}>
      <TopBar back="/baby/growth" />
      <Title>Add growth entry</Title>
      <View style={{ gap: 24 }}>
        <DateField label="Date" value={date} min={baby.dob} max={today} onChange={setDate} />
        <Field label="Weight, kg" mode="decimal" maxLength={5} placeholder="Optional" value={weight} onChange={(v) => { setWeight(v); setAsked(false); }}
          error={badWeight ? 'Numbers only, like 7.6' : doubt ? question.text : tried && empty && 'Add at least one number.'} />
        <Field label="Length, cm" mode="decimal" maxLength={5} placeholder="Optional" value={length} onChange={setLength} error={badLength} />
        <Field label="Head size, cm" mode="decimal" maxLength={5} placeholder="Optional" value={head} onChange={setHead} error={badHead} />
      </View>
    </Screen>
  );
}

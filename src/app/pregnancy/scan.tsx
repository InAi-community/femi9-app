import { useState } from 'react';
import { View } from 'react-native';
import { savedToast } from '@/components/sheets/after-save';
import { addMonths, type ISODate } from '@/lib/dates';
import { dueDateError } from '@/lib/validate';
import { get, update, useApp, useToday } from '@/state/store';
import { Button, DateField, Field, goUp, Screen, Title, TopBar, useFrameUi } from '@/ui';

/** D25 and F28. No field ever asks for the baby's sex. */
export default function AddScan() {
  const ui = useFrameUi();
  const today = useToday();
  const ours = useApp((s) => s.pregnancy?.due);
  const [date, setDate] = useState<ISODate>(ui('date', today));
  const [due, setDue] = useState<ISODate | ''>(ui('due', ''));
  const [length, setLength] = useState('');
  const [weight, setWeight] = useState('');
  const [tried, setTried] = useState(false);
  const wrong = due ? dueDateError(due, today) : ours ? null : 'Please add the due date.';
  const bad = (v: string) => !!v && !(Number(v) > 0);
  const off = !!wrong || bad(length) || bad(weight);
  const save = () => {
    if (off) return setTried(true);
    const { scans, pregnancy } = get();
    const n = (v: string) => (v ? Number(v) : undefined);
    update({ scans: [...scans, { date, due: due || ours!, length: n(length), weight: n(weight) }], ...(due ? { pregnancy: { due, source: 'scan' as const } } : {}) });
    goUp('/home');
    savedToast({ text: 'Scan saved', undo: () => update({ scans, pregnancy }) });
  };
  return (
    <Screen foot={<Button off={off} onPress={save}>Save scan</Button>}>
      <TopBar back="/home" />
      <Title sub="Copy these from your report. Leave out anything you don’t have.">Add your scan</Title>
      <View style={{ gap: 24 }}>
        <DateField label="Scan date" value={date} min={addMonths(today, -10)} max={today} onChange={setDate} />
        <DateField label="Due date on the report" value={due} onChange={setDue} hint="If this differs from ours, we’ll use the report." error={(due || tried) && wrong} />
        <Field label="Baby’s length, cm" mode="decimal" placeholder="Optional" maxLength={5} value={length} onChange={setLength} error={bad(length) && 'Numbers only, like 27.8'} />
        <Field label="Baby’s weight, grams" mode="numeric" placeholder="Optional" maxLength={5} value={weight} onChange={setWeight} error={bad(weight) && 'Numbers only, like 430'} />
      </View>
    </Screen>
  );
}

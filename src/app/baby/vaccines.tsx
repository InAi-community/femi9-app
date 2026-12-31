import { useState } from 'react';
import { View } from 'react-native';
import { vaccineGroups } from '@/components/stages/baby-lists';
import { NoBaby } from '@/components/stages/no-baby';
import { savedToast } from '@/components/sheets/after-save';
import type { VaccineItem } from '@/lib/baby';
import { fmtDayMonth, fmtFull, fmtShort, plural } from '@/lib/dates';
import { saveAnswer, updateBaby } from '@/state/actions';
import { useBaby } from '@/state/selectors';
import { useToday } from '@/state/store';
import type { Baby } from '@/state/types';
import { Button, Card, DateField, Field, Icon, Row, Rows, Screen, Section, Sheet, T, Title, TopBar, useFrameUi, useSheet } from '@/ui';

/** D35 to D37 */
export default function Vaccines() {
  const baby = useBaby();
  const today = useToday();
  const { name, param, open } = useSheet();
  if (!baby) return <NoBaby />;
  const { late, soon, later, given } = vaccineGroups(baby, today);
  const card = (v: VaccineItem) => (
    <Card key={v.id}>
      <T w={700} style={{ fontSize: 19, lineHeight: 27 }}>{v.name}</T>
      <T c={v.status === 'overdue' ? 'alert' : 'ink3'} style={{ marginTop: 4, marginBottom: 20 }}>{v.status === 'overdue' ? `Was due ${fmtDayMonth(v.due)}, ${plural(v.daysLate, 'day')} ago` : fmtFull(v.due)}</T>
      <Button kind="second" onPress={() => open('given', { vaccine: v.id })}>Mark as given</Button>
    </Card>
  );
  const picked = [...late, ...soon].find((v) => v.id === param('vaccine'));
  return (
    <>
      <Screen tab="Track">
        <TopBar back={true} />
        {late.length
          ? <Title sub="It’s fine to catch up. Call your clinic for a slot.">{late.length === 1 ? 'One vaccine is overdue' : `${late.length} vaccines are overdue`}</Title>
          : <Title sub="Nothing is overdue.">{`${baby.name}’s vaccines`}</Title>}
        {!!late.length && <View style={{ gap: 14 }}>{late.map(card)}</View>}
        {!!soon.length && <Section title="Due soon"><View style={{ gap: 14 }}>{soon.map(card)}</View></Section>}
        {!!later.length && <Section title="Coming up"><Rows>{later.map((v) => <Row key={v.id} title={v.name} sub={v.at} value={fmtShort(v.due)} />)}</Rows></Section>}
        {!!given.length && <Section title="Given"><Rows>{given.map((v) => <Row key={v.id} title={v.name} sub={fmtDayMonth(v.given!)} right={<Icon name="tick" c="violet" />} />)}</Rows></Section>}
      </Screen>
      {name === 'given' && picked && <GivenSheet baby={baby} vaccine={picked} />}
    </>
  );
}

function GivenSheet({ baby, vaccine }: { baby: Baby; vaccine: VaccineItem }) {
  const { close } = useSheet();
  const today = useToday();
  const [date, setDate] = useState(useFrameUi()('date', today));
  const [where, setWhere] = useState('');
  const save = () => {
    const before = baby.vaccines;
    updateBaby(baby.id, (b) => ({ vaccines: { ...b.vaccines, [vaccine.id]: date } }));
    // Kept beside the date until the baby's record has a place for it.
    if (where.trim()) saveAnswer(`vaccine-place-${baby.id}-${vaccine.id}`, where.trim());
    close();
    savedToast({ text: 'Marked as given', undo: () => updateBaby(baby.id, () => ({ vaccines: before })) });
  };
  return (
    <Sheet title={vaccine.name} actions={<Button onPress={save}>Mark as given</Button>}>
      <DateField label="Given on" value={date} min={baby.dob} max={today} onChange={setDate} />
      <Field label="Where" placeholder="Optional" maxLength={60} value={where} onChange={setWhere} />
    </Sheet>
  );
}

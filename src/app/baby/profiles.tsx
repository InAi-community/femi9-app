import { ageLabel } from '@/lib/baby';
import { useBaby } from '@/state/selectors';
import { update, useApp, useToday } from '@/state/store';
import { Button, goUp, Icon, Row, Rows, Screen, Title, TopBar } from '@/ui';

/** D39. Tapping a child switches the whole app to them. */
export default function Profiles() {
  const babies = useApp((s) => s.babies);
  const now = useBaby();
  const today = useToday();
  return (
    <Screen foot={<Button icon="plus" href="/questions/baby-birth">{babies.length ? 'Add another baby' : 'Add my baby'}</Button>}>
      <TopBar back="/home" />
      <Title>Your children</Title>
      <Rows>{babies.map((b) => {
        const on = b.id === now?.id;
        return <Row key={b.id} icon="heart" title={b.name} sub={`${ageLabel(b.dob, today)} old`} right={on && <Icon name="tick" c="violet" />} onPress={on ? undefined : () => { update({ babyId: b.id }); goUp('/home'); }} />;
      })}</Rows>
    </Screen>
  );
}

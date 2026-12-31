import { MomentPage } from '@/components/stages/parts';
import { fmtMoment, plural } from '@/lib/dates';
import { useApp, useToday } from '@/state/store';
import { Button, goUp, Row, Rows, Screen, Title, TopBar } from '@/ui';

/** D21 and F25 */
export default function KickHistory() {
  const kicks = useApp((s) => s.kicks);
  const today = useToday();
  const foot = <Button onPress={() => goUp('/pregnancy/kicks')}>Count kicks</Button>;
  if (!kicks.length) return <MomentPage pic="v-stages-4" back="/pregnancy/kicks" title="No counts yet" text="Your first count will show here." foot={foot} />;
  return (
    <Screen foot={foot}>
      <TopBar back="/pregnancy/kicks" />
      <Title>Kick history</Title>
      <Rows>{[...kicks].sort((a, b) => b.at.localeCompare(a.at)).map((k) => <Row key={k.at} title={fmtMoment(k.at, today)} sub={plural(k.minutes, 'minute')} big="sm" value={plural(k.count, 'kick')} />)}</Rows>
    </Screen>
  );
}

import { PHONE } from '@/data/limits';
import { Button, Note, resetTo, Row, Rows, Screen, Title, TopBar } from '@/ui';

/** D42 */
export default function MoodLow() {
  return (
    <Screen foot={<><Button icon="phone" href={`tel:${PHONE.helpline}`}>{`Call ${PHONE.helpline}`}</Button><Button kind="text" onPress={() => resetTo('/home')}>Back to Home</Button></>}>
      <TopBar back="/home" />
      <Title sub="Many new mothers feel this way, and help works. You don’t have to carry it alone.">Please talk to your doctor</Title>
      <Rows><Row icon="phone" title={PHONE.helplineName} sub="Free, day and night, in many languages" big="md" value={PHONE.helpline} /></Rows>
      <Note title="In danger right now?">{`Call ${PHONE.emergency}, or ask someone near you to stay with you.`}</Note>
    </Screen>
  );
}

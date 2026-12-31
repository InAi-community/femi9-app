import { DANGER_SIGNS } from '@/data/content';
import { PHONE } from '@/data/limits';
import { Bullets, Button, Screen, Title, TopBar } from '@/ui';

/** D18 */
export default function DangerSigns() {
  return (
    <Screen foot={<Button icon="phone" href={`tel:${PHONE.emergency}`}>{`Call ${PHONE.emergency}`}</Button>}>
      <TopBar back={true} />
      <Title>Go to the hospital now if</Title>
      <Bullets items={DANGER_SIGNS} />
    </Screen>
  );
}

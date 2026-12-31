import { Button, type ImageName, Moment, resetTo, Screen } from '@/ui';
import { STAGES } from '@/data/stages';
import { useApp } from '@/state/store';

export default function AllSet() {
  const { profile, stage } = useApp();
  return (
    <Screen foot={<Button onPress={() => resetTo('/home')}>Go to Home</Button>}>
      <Moment pic={STAGES[stage ?? 'wellness'].image as ImageName} title={`You’re all set, ${profile.name}`}>Your first estimates are ready. They get better each time you log.</Moment>
    </Screen>
  );
}

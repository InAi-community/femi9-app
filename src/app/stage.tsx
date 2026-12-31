import { router } from 'expo-router';
import { useState } from 'react';
import { StageGrid } from '@/components/stage-grid';
import { Button, Screen, Title, TopBar } from '@/ui';
import { FLOWS } from '@/data/questions';
import type { StageId } from '@/state/types';

export default function ChooseStage() {
  const [stage, setStage] = useState<StageId>('wellness');
  return (
    <Screen foot={<Button onPress={() => router.push(`/questions/${FLOWS[stage][0]}`)}>Continue</Button>}>
      <TopBar back="/reminders" />
      <Title sub="Age is only a guide. You can change it later.">Which stage are you in?</Title>
      <StageGrid value={stage} onChange={setStage} />
    </Screen>
  );
}

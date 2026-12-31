import { useState } from 'react';
import { StageGrid } from '@/components/stage-grid';
import { moveTo, needsQuestions } from '@/components/stages/moves';
import { FLOWS } from '@/data/questions';
import { STAGES } from '@/data/stages';
import { plural } from '@/lib/dates';
import { useApp } from '@/state/store';
import type { StageId } from '@/state/types';
import { Button, goUp, Screen, Sheet, showToast, Title, TopBar, useFrameUi, useSheet } from '@/ui';

/** D53 and D54 */
export default function ChangeStage() {
  const now = useApp((s) => s.stage) ?? 'wellness';
  const [stage, setStage] = useState<StageId>(useFrameUi()('pick', now));
  const { name, open, close } = useSheet();
  const same = stage === now;
  const ask = needsQuestions(stage) ? `We’ll ask ${plural(FLOWS[stage].length, 'short question')}. Everything you’ve logged stays in your history.` : 'Your baby’s logs are still here. Everything you’ve logged stays in your history.';
  return (
    <>
      <Screen foot={<Button off={same} onPress={() => (same ? showToast({ text: 'This is your stage now. Pick another one.', icon: 'heart' }) : open('confirm'))}>Change stage</Button>}>
        <TopBar back="/profile" />
        <Title sub="Your history stays with you.">Change your stage</Title>
        <StageGrid value={stage} current={now} onChange={setStage} />
      </Screen>
      {name === 'confirm' && (
        <Sheet firm title={`Move to ${STAGES[stage].name}?`} sub={ask} actions={<>
          <Button onPress={() => { close(); moveTo(stage); }}>Move</Button>
          <Button kind="second" onPress={() => { close(); goUp('/profile'); }}>{`Stay in ${STAGES[now].name}`}</Button>
        </>} />
      )}
    </>
  );
}

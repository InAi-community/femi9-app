import { Button, Note, resetTo, Screen, Title, TopBar } from '@/ui';

/** D47. Always shows after bleeding that follows 12 months without a period. She can't switch it off. */
export default function BleedingDoctor() {
  return (
    <Screen foot={<><Button href="/summary">Make my summary</Button><Button kind="text" onPress={() => resetTo('/home')}>Back to Home</Button></>}>
      <TopBar back="/home" />
      <Title sub="You logged bleeding after 12 months without a period. It is often nothing serious, but a doctor should always check it.">Please contact a doctor</Title>
      <Note title="What to tell them">When it started, how much there was, and any pain. It’s all in your activity summary.</Note>
    </Screen>
  );
}

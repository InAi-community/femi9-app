import { type Href, Redirect, router } from 'expo-router';
import { FRAMES, FRAMES_ON, frameHref, seedFor } from '@/dev/frames';
import { hydrateDemo } from '@/state/store';
import { Row, Rows, Screen, Title, TopBar } from '@/ui';

/** Every drawing on the board, one tap each, with sample data. For the team only: release builds don't have it. */
export default function Screens() {
  if (!FRAMES_ON) return <Redirect href="/" />;
  return (
    <Screen>
      <TopBar back="/welcome" />
      <Title sub="Tap one to open it with sample data. Close and open the app to go back to your own.">All screens</Title>
      <Rows tight>
        {Object.entries(FRAMES).map(([code, f]) => (
          <Row key={code} title={`${code}  ${f.title}`} onPress={() => { hydrateDemo(seedFor(code)); router.push(frameHref(code) as Href); }} />
        ))}
      </Rows>
    </Screen>
  );
}

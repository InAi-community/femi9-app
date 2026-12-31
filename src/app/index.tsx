import { type Href, router } from 'expo-router';
import { useEffect } from 'react';
import { Logo, Pic, Press, Screen, useFrameUi } from '@/ui';
import { get } from '@/state/store';

/** Splash: 1.5 seconds, then Welcome, or Home if she is signed in. */
export default function Splash() {
  const stay = useFrameUi()('stay', false);
  const next = () => {
    const s = get();
    router.replace((!s.signedIn ? '/welcome' : s.settings.lock && !s.unlocked ? '/unlock' : s.quiz ? '/resume' : s.stage ? '/home' : '/stage') as Href);
  };
  useEffect(() => {
    if (stay) return;
    const id = setTimeout(next, 1500);
    return () => clearTimeout(id);
  });
  return (
    <Screen under={<Pic name="v-welcome" fit="cover" style={{ width: '100%', height: '100%' }} />}
      over={<Press scale={1} accessibilityLabel="Open the app" onPress={next} style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}><Logo height={104} style={{ marginTop: -330 }} /></Press>} />
  );
}

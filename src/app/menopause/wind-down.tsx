import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { MomentPage, RoundHead } from '@/components/stages/parts';
import { paint } from '@/styles/tokens';
import { Button, goUp, Screen, T, TopBar, useFrameUi } from '@/ui';

const IN = 4, OUT = 6, MINUTES = 5;

/** D52. The circle grows and shrinks with the breath, unless the phone is set to reduce motion. */
export default function WindDown() {
  const [at, setAt] = useState<number>(useFrameUi()('at', 0));
  const [still, setStill] = useState(!!process.env.EXPO_PUBLIC_STILL);
  const size = useState(() => new Animated.Value(still ? 1 : 0.82))[0];
  const second = at % (IN + OUT);
  const breathingIn = second < IN;
  const done = at >= MINUTES * 60;
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((on) => on && setStill(true)).catch(() => { /* keep moving */ }); }, []);
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setAt((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [done]);
  useEffect(() => {
    if (still || done) { size.setValue(1); return; }
    const move = Animated.timing(size, { toValue: breathingIn ? 1 : 0.82, duration: (breathingIn ? IN : OUT) * 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [breathingIn, still, done, size]);
  const leave = () => goUp('/track');
  if (done) return <MomentPage pic="v-stages-6" back="/track" title="Sleep well" text="That was 5 minutes of slow breathing. Put the phone down when you’re ready." foot={<Button onPress={leave}>Done</Button>} />;
  return (
    <Screen foot={<Button kind="second" onPress={leave}>Stop</Button>}>
      <TopBar back="/track" />
      <View style={{ marginBottom: -20 }}><RoundHead title="Breathe out slowly">4 seconds in, 6 seconds out.</RoundHead></View>
      <View style={{ paddingTop: 30, paddingBottom: 20 }}>
        <Animated.View style={{ width: 260, height: 260, borderRadius: 130, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff', backgroundImage: paint.baby, transform: [{ scale: size }], boxShadow: '0px 0px 0px 9px rgba(255,255,255,0.22), 0px 26px 50px -14px rgba(74,44,140,0.55), inset 0px -14px 34px rgba(150,118,226,0.35)' }}>
          <T w={300} style={{ fontSize: 84, lineHeight: 84, letterSpacing: -2.5 }}>{breathingIn ? IN - second : IN + OUT - second}</T>
          <T w={600} accessibilityLiveRegion="polite" style={{ fontSize: 19, lineHeight: 26 }}>{breathingIn ? 'Breathe in' : 'Breathe out'}</T>
        </Animated.View>
      </View>
      <T center style={{ fontSize: 17, lineHeight: 24 }}>{`${Math.floor(at / 60) + 1} of ${MINUTES} minutes`}</T>
    </Screen>
  );
}

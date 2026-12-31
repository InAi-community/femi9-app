import * as Haptics from 'expo-haptics';
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { color, motion } from '@/styles/tokens';

/**
 * Everything that moves, in one place. Short and soft: nothing bounces, nothing loops except breathing pictures and loading.
 * If the phone asks for less motion, everything simply appears.
 */
let calm = !!process.env.EXPO_PUBLIC_STILL;
const waiting = new Set<() => void>();
const setCalm = (on: boolean) => { if (process.env.EXPO_PUBLIC_STILL || on === calm) return; calm = on; waiting.forEach((f) => f()); };
AccessibilityInfo.isReduceMotionEnabled().then(setCalm).catch(() => { /* keep moving */ });
AccessibilityInfo.addEventListener('reduceMotionChanged', setCalm);
const listen = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };
/** True when nothing should move. */
export const useCalm = () => useSyncExternalStore(listen, () => calm, () => calm);
export const isCalm = () => calm;
/** A time from tokens.motion, or 0 when nothing should move. */
export const ms = (time: number) => (calm ? 0 : time);

const ANDROID = { pick: Haptics.AndroidHaptics.Segment_Tick, kick: Haptics.AndroidHaptics.Context_Click, done: Haptics.AndroidHaptics.Confirm, wrong: Haptics.AndroidHaptics.Reject };
/** A light buzz. pick: a choice. kick: each kick. done: saved. wrong: a wrong code. The phone's own touch feedback setting wins. */
export function buzz(kind: keyof typeof ANDROID) {
  if (Platform.OS === 'web') return;
  (Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(ANDROID[kind])
    : kind === 'pick' ? Haptics.selectionAsync()
      : kind === 'kick' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        : Haptics.notificationAsync(kind === 'done' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error)
  ).catch(() => { /* a phone that can't */ });
}

/** Goes to 1 while `on`, and back to 0. Starts where it should be, without moving. */
export function useFade(on: boolean, duration: number = motion.choice) {
  const v = useState(() => new Animated.Value(on ? 1 : 0))[0];
  useEffect(() => {
    const move = Animated.timing(v, { toValue: on ? 1 : 0, duration: ms(duration), easing: Easing.out(Easing.quad), useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [on, v, duration]);
  return v;
}
/** The chosen look of a button, fading in behind its words. `edge` is the width of the button's own border. */
export function Chosen({ on, style, edge = 1 }: { on: boolean; style: StyleProp<ViewStyle>; edge?: number }) {
  const opacity = useFade(on);
  return <Animated.View style={[StyleSheet.absoluteFill, { margin: -edge, pointerEvents: 'none' }, style, { opacity }]} />;
}

/** Swells a little when `on` changes to something true: a heart, a mood, a number. */
export function Pop({ on, by = 1.14, children, style }: { on: unknown; by?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const scale = useState(() => new Animated.Value(1))[0];
  const was = useRef(on);
  useEffect(() => {
    if (was.current === on) return;
    was.current = on;
    if (!on || calm) return;
    Animated.sequence([by, 1].map((toValue) => Animated.timing(scale, { toValue, duration: motion.choice, easing: Easing.inOut(Easing.quad), useNativeDriver: true }))).start();
  }, [on, by, scale]);
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** Fades in and rises a little, once, when it first shows. */
export function Rise({ children, delay = 0, by = 12, style }: { children: ReactNode; delay?: number; by?: number; style?: StyleProp<ViewStyle> }) {
  const v = useState(() => new Animated.Value(calm ? 1 : 0))[0];
  useEffect(() => {
    const move = Animated.timing(v, { toValue: 1, duration: ms(motion.rise), delay: ms(delay), easing: Easing.out(Easing.cubic), useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [by, 0] }) }] }]}>{children}</Animated.View>;
}

/** A picture that breathes very slowly. `drift` moves it up and down by px, `swell` grows it by a share. */
export function Float({ children, drift = 5, swell = 0, style }: { children: ReactNode; drift?: number; swell?: number; style?: StyleProp<ViewStyle> }) {
  const still = useCalm();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (still) { v.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(v, { toValue, duration: motion.float / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }))));
    loop.start();
    return () => loop.stop();
  }, [v, still]);
  const to = (a: number, b: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return <Animated.View style={[style, { transform: [{ translateY: to(0, -drift) }, { scale: to(1, 1 + swell) }] }]}>{children}</Animated.View>;
}

/** One piece of a progress bar. It fills from the left when `fill` is on. */
function Step({ on, fill, duration, tint, track }: { on: boolean; fill: boolean; duration: number; tint: string; track: string }) {
  const x = useState(() => new Animated.Value(on && !(fill && !calm) ? 1 : 0))[0];
  useEffect(() => {
    if (!on) { x.setValue(0); return; }
    if (!fill) { x.setValue(1); return; }
    x.setValue(calm ? 1 : 0);
    const move = Animated.timing(x, { toValue: 1, duration: ms(duration), easing: duration > 1000 ? Easing.linear : Easing.out(Easing.cubic), useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [on, fill, duration, x]);
  return (
    <View style={{ flex: 1, height: 5, borderRadius: 3, overflow: 'hidden', backgroundColor: track }}>
      <Animated.View style={{ flex: 1, borderRadius: 3, backgroundColor: tint, transformOrigin: 'left', transform: [{ scaleX: x }] }} />
    </View>
  );
}
/** "2 of 5" as bars. The newest one fills up. */
export const Steps = ({ n, of, duration = motion.page, tint = color.violet, track = 'rgba(106,72,184,0.2)' }: { n: number; of: number; duration?: number; tint?: string; track?: string }) => (
  <>{Array.from({ length: of }, (_, i) => <Step key={i} on={i < n} fill={i === n - 1} duration={duration} tint={tint} track={track} />)}</>
);

import { router, type Href } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Animated, Easing, Linking, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { motion } from '@/styles/tokens';
import { isCalm } from './motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Opens a page of the app, a website, or the phone's dialler. */
export function follow(href: string) {
  if (/^(tel:|mailto:|sms:|https?:)/.test(href)) Linking.openURL(href).catch(() => { /* no app for it */ });
  else router.push(href as Href);
}

export interface PressProps extends Omit<PressableProps, 'style' | 'children' | 'onPress'> {
  href?: string;
  onPress?: () => void;
  /** How far it shrinks under the thumb. 1 for rows. */
  scale?: number;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Everything that can be tapped. */
export function Press({ href, onPress, scale = 0.97, style, pressedStyle, children, ...rest }: PressProps) {
  const size = useState(() => new Animated.Value(1))[0];
  const [pressed, setPressed] = useState(false);
  const shrink = scale !== 1 && !isCalm();
  const down = () => Animated.timing(size, { toValue: scale, duration: motion.press, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  const up = () => Animated.spring(size, { toValue: 1, speed: 28, bounciness: 5, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      accessibilityRole={href && /^https?:/.test(href) ? 'link' : 'button'}
      {...rest}
      onPress={() => { onPress?.(); if (href) follow(href); }}
      onPressIn={() => { if (shrink) down(); if (pressedStyle) setPressed(true); }}
      onPressOut={() => { if (scale !== 1) up(); if (pressedStyle) setPressed(false); }}
      style={[style, { transform: [{ scale: size }] }, pressed && pressedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}

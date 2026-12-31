import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import { create } from 'zustand';
import { LIMITS } from '@/data/limits';
import { color, motion } from '@/styles/tokens';
import { buzz, ms } from './motion';
import { Icon, type IconName, TextLink } from './basics';
import { useRoom } from './room';
import { T } from './text';

export interface Toast { text: string; icon?: IconName; action?: string; onAction?: () => void; /** Sits above a text box. */ up?: boolean }
const useToastStore = create<{ toast: Toast | null }>(() => ({ toast: null }));
/** Short message: stays 4 seconds. */
export const showToast = (toast: Toast | string) => useToastStore.setState({ toast: typeof toast === 'string' ? { text: toast } : toast });
export const hideToast = () => useToastStore.setState({ toast: null });

export function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  const { tabs } = useRoom();
  const seen = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!toast) return;
    seen.setValue(0);
    const go = (toValue: number) => Animated.timing(seen, { toValue, duration: ms(motion.toastIn), useNativeDriver: true });
    go(1).start();
    if (!toast.icon) buzz('done');
    const id = setTimeout(() => go(0).start(({ finished }) => finished && hideToast()), LIMITS.toastMs);
    return () => clearTimeout(id);
  }, [toast, seen]);
  if (!toast) return null;
  return (
    <Animated.View accessibilityLiveRegion="polite" accessibilityRole="alert" style={{
      position: 'absolute', left: 24, right: 24, bottom: toast.up ? tabs + 74 : tabs + 20, zIndex: 50, minHeight: 56, borderRadius: 28, backgroundColor: color.ink,
      flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 20, boxShadow: '0px 18px 34px -12px rgba(43,23,75,0.6)',
      opacity: seen, transform: [{ translateY: seen.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
    }}>
      <Icon name={toast.icon ?? 'tick'} c="white" />
      <T w={600} c="white" style={{ lineHeight: 21, flex: 1 }}>{toast.text}</T>
      {toast.action && <TextLink c="sun" onPress={() => { hideToast(); toast.onAction?.(); }}>{toast.action}</TextLink>}
    </Animated.View>
  );
}

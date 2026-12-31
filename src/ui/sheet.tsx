import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, PanResponder, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useNavigation } from 'expo-router';
import { color, motion, paint, shadow } from '@/styles/tokens';
import { Lead, LookContext, RoundButton } from './basics';
import { useBack, useSheet } from './nav';
import { Press } from './press';
import { useRoom } from './room';
import { balanced, T } from './text';

const still = !!process.env.EXPO_PUBLIC_STILL;

/** The dimmed page and the panel that rises. Use Sheet; this is for panels with their own inside (the Google chooser). */
export function SheetFrame({ children, onClose, label, tall }: { children: ReactNode; onClose: () => void; label?: string; /** Fills the screen up to this many px from the top (of an 844 px phone). */ tall?: number }) {
  const { height } = useWindowDimensions();
  const room = useRoom();
  const y = useState(() => new Animated.Value(still ? 0 : height))[0];
  useEffect(() => { Animated.timing(y, { toValue: 0, duration: motion.sheetIn, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [y]);
  const shut = useCallback(() => {
    Animated.timing(y, { toValue: height, duration: motion.sheetOut, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => onClose());
  }, [y, height, onClose]);
  useBack(shut);
  // On iPhone, swiping from the edge would leave the page while a sheet is open.
  const nav = useNavigation();
  useEffect(() => { nav.setOptions({ gestureEnabled: false }); return () => nav.setOptions({ gestureEnabled: true }); }, [nav]);
  const shutNow = useRef(shut);
  useEffect(() => { shutNow.current = shut; }, [shut]);
  // eslint-disable-next-line react-hooks/refs -- the handlers run on touch, not while drawing
  const [drag] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => { if (g.dy > 80 || g.vy > 0.8) shutNow.current(); else Animated.spring(y, { toValue: 0, bounciness: 0, useNativeDriver: true }).start(); },
  }));
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 40 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: tall ? 'rgba(62,38,118,0.4)' : 'rgba(62,38,118,0.46)', opacity: y.interpolate({ inputRange: [0, height], outputRange: [1, 0] }) }]}>
        <Pressable accessibilityLabel="Close" accessibilityRole="button" style={{ flex: 1 }} onPress={shut} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={{ flex: 1, justifyContent: 'flex-end', paddingTop: tall ? Math.max(room.top + 13, (height * tall) / 844) : room.top + 13 }}>
        <Animated.View accessibilityViewIsModal accessibilityLabel={label} style={[s.panel, { paddingBottom: room.foot, transform: [{ translateY: y }] }, tall ? { flex: 1 } : null]}>
          <View {...drag.panHandlers} style={s.grabArea}><View style={s.grab} /></View>
          <LookContext.Provider value="">{children}</LookContext.Provider>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

/**
 * Rises from the bottom. Drag the handle down, tap the dimmed page, tap the cross or press back to close.
 * `firm` is for "are you sure?" sheets: no cross, she must choose a button.
 * `tall` is the full height kind (Log today): the buttons sit at the bottom of the screen.
 */
export function Sheet({ title, sub, children, actions, firm, onClose, tall }: {
  title: ReactNode; sub?: ReactNode; children?: ReactNode; actions?: ReactNode; firm?: boolean; onClose?: () => void; tall?: number;
}) {
  const { close } = useSheet();
  const shut = onClose ?? close;
  return (
    <SheetFrame onClose={shut} tall={tall} label={typeof title === 'string' ? title : undefined}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: tall ? 'center' : 'flex-start', justifyContent: 'space-between', minHeight: tall ? 48 : undefined, marginTop: tall ? 0 : 6 }}>
        <View style={{ flexShrink: 1 }}>
          <T v="sheetTitle" accessibilityRole="header" {...balanced} style={tall ? { fontSize: 30, lineHeight: 34 } : null}>{title}</T>
          {sub != null && (typeof sub === 'string' ? <Lead style={{ marginTop: 10 }}>{sub}</Lead> : sub)}
        </View>
        {!firm && <RoundButton icon="x" label="Close" glass onPress={shut} style={tall ? null : { marginTop: -4 }} />}
      </View>
      {children != null && (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={[{ marginHorizontal: -24 }, tall ? { flex: 1, marginTop: 20 } : { flexGrow: 0, flexShrink: 1, marginTop: 18 }]}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 6, gap: tall ? 30 : 24 }}>{children}</ScrollView>
      )}
      {actions != null && <View style={tall ? { paddingTop: 12, gap: 16 } : { gap: 12, marginTop: children != null ? 22 : 28 }}><LookContext.Provider value={tall ? '' : 'sheet'}>{actions}</LookContext.Provider></View>}
    </SheetFrame>
  );
}

/** Drawn like the phone's own pop-up. Shown before the real one, or in its place in the web preview. */
export function SystemDialog({ title, text, buttons }: { title: string; text: string; buttons: { label: string; onPress: () => void }[] }) {
  const { height } = useWindowDimensions();
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 40, backgroundColor: 'rgba(62,38,118,0.46)', paddingTop: height * 0.355 }]}>
      <View accessibilityViewIsModal accessibilityRole="alert" style={{ marginHorizontal: 58, borderRadius: 28, backgroundColor: '#fff', overflow: 'hidden', boxShadow: '0px 30px 70px rgba(43,23,75,0.45)' }}>
        <View style={{ paddingTop: 24, paddingHorizontal: 22, paddingBottom: 20 }}>
          <T center w={700} style={{ fontSize: 18, lineHeight: 24 }}>{title}</T><T center style={{ fontSize: 15, lineHeight: 21, marginTop: 8 }}>{text}</T>
        </View>
        {buttons.map((b) => (
          <Press key={b.label} scale={1} onPress={b.onPress} pressedStyle={{ backgroundColor: color.mist }} style={{ height: 52, borderTopWidth: 1, borderTopColor: color.sky, alignItems: 'center', justifyContent: 'center' }}><T c="violetDeep" style={{ fontSize: 17 }}>{b.label}</T></Press>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { borderTopLeftRadius: 36, borderTopRightRadius: 36, borderTopWidth: 1, borderTopColor: '#fff', backgroundColor: '#F6F1FD', backgroundImage: paint.sheet, boxShadow: shadow.sheet, paddingHorizontal: 24, flexShrink: 1 },
  grabArea: { alignItems: 'center', paddingTop: 12, paddingBottom: 14, marginHorizontal: -24 },
  grab: { width: 40, height: 5, borderRadius: 3, backgroundColor: '#9C8BC0' },
});

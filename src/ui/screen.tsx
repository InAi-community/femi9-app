import { router, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, type ReactNode, type Ref, useContext, useEffect, useRef } from 'react';
import { KeyboardAvoidingView, ScrollView, type ScrollViewInstance, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { PhoneBars } from '@/dev/phone-bars';
import { useApp } from '@/state/store';
import { color, paint } from '@/styles/tokens';
import { Icon, type IconName, LookContext, RoundButton } from './basics';
import { goUp, useSheet } from './nav';
import { Rise } from './motion';
import { Press } from './press';
import { useKeyboardOpen, useRoom } from './room';
import { T } from './text';

export type Tab = 'Home' | 'Track' | 'Community' | 'Ask' | 'Profile';
const TABS: [Tab, IconName, string][] = [
  ['Home', 'home', '/home'], ['Track', 'cal', '/track'], ['Community', 'people', '/community'], ['Ask', 'ask', '/ask'], ['Profile', 'user', '/profile'],
];
/** Under-18s have no Ask tab. */
export function Tabs({ on }: { on: Tab }) {
  const teen = useApp((s) => s.stage === 'teen');
  const { tabs } = useRoom();
  return (
    <View accessibilityRole="tablist" style={[s.tabs, { height: tabs }]}>
      {TABS.filter(([n]) => !(teen && n === 'Ask')).map(([n, icon, href]) => (
        <Press key={n} accessibilityRole="tab" accessibilityLabel={n} accessibilityState={{ selected: n === on }} onPress={() => router.navigate(href as Href)} style={{ flex: 1, height: 48, alignItems: 'center', gap: 3 }}>
          <Icon name={icon} size={24} c={n === on ? 'violetDeep' : 'ink2'} fill={n === on ? color.sky : 'none'} />
          <T v="tabLabel" w={n === on ? 700 : 500} c={n === on ? 'violetDeep' : 'ink2'} maxFontSizeMultiplier={1.15} numberOfLines={1}>{n}</T>
        </Press>
      ))}
    </View>
  );
}

/** The sheets that can open over any page (components/sheets). Set in src/app/_layout.tsx. */
export const SheetsContext = createContext<ReactNode>(null);

export interface ScreenProps {
  children?: ReactNode;
  /** calm: privacy and security. hm: Home. qs: one question per screen. bg: one big round button. st: over a dark photo. welcome: the welcome page. */
  look?: '' | 'calm' | 'hm' | 'qs' | 'bg' | 'st' | 'welcome';
  tab?: Tab;
  /** Main button area. Its button stays 128 px above the bottom, with or without a link under it. */
  foot?: ReactNode;
  /** Behind the page: a photo or a glow. */
  under?: ReactNode;
  /** Above the page: outside the scrolling part. */
  over?: ReactNode;
  footStyle?: StyleProp<ViewStyle>;
  /** Space between the parts of the page. 32 unless the drawing says otherwise. */
  gap?: number;
  /** Keep the end of a chat in view when this changes. */
  stickToEnd?: unknown;
  scrollRef?: Ref<ScrollViewInstance>;
}
const GAP: Partial<Record<NonNullable<ScreenProps['look']>, number>> = { hm: 14, qs: 0, bg: 24 };

/** Every page. It handles the phone's bars, the keyboard, scrolling, the tab bar and the main button. */
export function Screen({ children, look = '', tab, foot, under, over, footStyle, gap, stickToEnd, scrollRef }: ScreenProps) {
  const own = useRef<ScrollViewInstance>(null);
  const room = useRoom();
  const typing = useKeyboardOpen();
  const sheetOpen = !!useSheet().name;
  const sheets = useContext(SheetsContext);
  const chat = stickToEnd !== undefined;
  useEffect(() => { if (chat) own.current?.scrollToEnd({ animated: false }); }, [chat, stickToEnd]);
  const showTabs = tab && !typing;
  // Home settles in softly when the app opens. Other pages slide or fade as a whole.
  const Holder = tab === 'Home' ? Rise : View;
  return (
    <View style={[s.fill, { backgroundColor: color.mist, backgroundImage: look === 'calm' ? paint.calm : look === 'welcome' ? paint.welcome : paint.page }]}>
      <StatusBar style={look === 'st' ? 'light' : 'dark'} />
      {/* While a sheet is open, screen readers skip the page behind it. */}
      <View style={s.fill} importantForAccessibility={sheetOpen ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={sheetOpen}>
        {under && <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">{under}</View>}
        <KeyboardAvoidingView behavior="padding" style={s.fill}>
          <View style={s.fill}>
            <LookContext.Provider value={look}>
              {children && (
                <Holder style={s.fill}>
                <ScrollView ref={scrollRef ?? own} style={{ marginTop: room.top }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
                  onContentSizeChange={chat ? () => own.current?.scrollToEnd({ animated: false }) : undefined}
                  contentContainerStyle={{ flexGrow: 1, paddingTop: 8, paddingHorizontal: 24, gap: gap ?? GAP[look] ?? 32, paddingBottom: foot ? (tab ? room.tabs + 92 : 148 + room.foot) : tab ? room.tabs + 40 : 40 + room.bottom / 2 }}>
                  {children}
                </ScrollView>
                </Holder>
              )}
            </LookContext.Provider>
            {foot && (
              <View pointerEvents="box-none" style={[s.foot, showTabs ? { bottom: room.tabs, paddingBottom: 18 } : { paddingBottom: typing ? 12 : room.foot, minHeight: typing ? 0 : 142 + room.foot }, footStyle]}>{foot}</View>
            )}
            {showTabs && <Tabs on={tab} />}
          </View>
        </KeyboardAvoidingView>
        {over}
      </View>
      <PhoneBars light={look === 'st'} />
      {sheets}
    </View>
  );
}

/** Back on the left, one action on the right. `back` is the parent page; `true` goes to wherever she came from. */
export function TopBar({ back, right, middle }: { back?: string | true | (() => void); right?: ReactNode; middle?: ReactNode }) {
  const go = () => {
    if (typeof back === 'function') back();
    else if (typeof back === 'string') goUp(back);
    else if (router.canGoBack()) router.back();
    else router.replace('/home');
  };
  return (
    <View style={s.top}>
      <View style={{ marginLeft: -14 }}><RoundButton icon="back" label="Back" onPress={go} /></View>
      {middle}
      {right ?? (middle ? null : <View />)}
    </View>
  );
}
/** Big title of a tab page, with something on the right if needed. */
export const TabTitle = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <View style={[s.top, { marginTop: 4 }]}><T v="pageTitle" accessibilityRole="header">{children}</T>{right}</View>
);
export const Hello = ({ name, line, right }: { name: string; line: string; right?: ReactNode }) => (
  <View style={[s.top, { marginTop: 4 }]}>
    <View style={{ flexShrink: 1 }}><T v="greeting" accessibilityRole="header" numberOfLines={1}>{`Hello, ${name}`}</T><T c="ink3" style={{ fontSize: 15, lineHeight: 20, marginTop: 2 }}>{line}</T></View>{right}
  </View>
);
/** The soft light behind Home and Track. */
export const Moonglow = () => <View style={{ position: 'absolute', left: -60, top: 110, width: 510, height: 430, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.85), rgba(255,255,255,0) 66%)' }} />;

const s = StyleSheet.create({
  fill: { flex: 1 },
  tabs: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', paddingTop: 9, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: '#fff', backgroundColor: 'rgba(252,250,255,0.98)', boxShadow: '0px -12px 34px -14px rgba(74,44,140,0.24)' },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, paddingHorizontal: 24, gap: 6, backgroundImage: `linear-gradient(180deg, rgba(249,246,254,0), rgba(249,246,254,0.97) 26px, ${color.mist})` },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
});

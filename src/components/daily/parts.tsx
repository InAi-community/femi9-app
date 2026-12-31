import { router, Stack, useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';
import { fmtWeekdayShort, type ISODate, parts } from '@/lib/dates';
import { color, shadow } from '@/styles/tokens';
import { glass, goUp, Icon, type IconName, Press, T } from '@/ui';

const TRACK = { Today: '/track', Calendar: '/track/calendar', Insights: '/track/insights' } as const;
type TrackPage = keyof typeof TRACK;

/** Today, Calendar, Insights: three pages that feel like one, so there is no slide between them. */
export function TrackTabs({ on }: { on: TrackPage }) {
  const go = (to: TrackPage) => {
    if (to === on) return;
    if (to === 'Today') goUp(TRACK.Today);
    else if (on === 'Today') router.push(TRACK[to]);
    else router.replace(TRACK[to]);
  };
  return (
    <>
      {on !== 'Today' && <Stack.Screen options={{ animation: 'none' }} />}
      <View accessibilityRole="tablist" style={[glass, { flexDirection: 'row', height: 54, borderRadius: 27, padding: 4 }]}>
        {(Object.keys(TRACK) as TrackPage[]).map((p) => (
          <Press key={p} scale={1} accessibilityRole="tab" accessibilityState={{ selected: p === on }} onPress={() => go(p)}
            style={[{ flex: 1, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, p === on && { backgroundColor: '#fff', boxShadow: '0px 5px 14px -5px rgba(74,44,140,0.4)' }]}>
            <T w={p === on ? 700 : 500} c={p === on ? 'ink' : 'ink3'} numberOfLines={1}>{p}</T>
          </Press>
        ))}
      </View>
    </>
  );
}

/** Small rounded button: article topics, Save, Not useful. */
export function Pill({ children, on, done, icon, onPress }: { children: string; on?: boolean; /** Pressed already: "Saved". */ done?: boolean; icon?: IconName; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityState={{ selected: !!(on || done) }}
      style={{ height: 44, borderRadius: 22, paddingRight: 16, paddingLeft: icon ? 13 : 16, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: on ? color.violet : done ? color.tint : '#fff', boxShadow: on ? undefined : shadow.hairline }}>
      {icon && <Icon name={icon} small c="violetDeep" fill={done ? color.violetDeep : 'none'} />}
      <T w={600} c={on ? 'white' : 'violetDeep'} style={{ fontSize: 15, lineHeight: 21 }}>{children}</T>
    </Press>
  );
}

/** "22 Tue" in front of a history row. */
export const DayLead = ({ date }: { date: ISODate }) => (
  <View style={{ width: 46, alignItems: 'center' }}>
    <T w={300} style={{ fontSize: 28, lineHeight: 30, letterSpacing: -0.8 }}>{parts(date).d}</T>
    <T v="small" c="ink3" style={{ lineHeight: 18 }}>{fmtWeekdayShort(date)}</T>
  </View>
);

/** Tabs stay alive in the background. This keeps their sheets, and Android's back button, to the page she is on. */
export const WhenFocused = ({ children }: { children: ReactNode }) => (useIsFocused() ? <>{children}</> : null);

export const Group = ({ children, gap = 12, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) => <View style={[{ gap }, style]}>{children}</View>;

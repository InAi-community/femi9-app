import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';
import { PHONE } from '@/data/limits';
import { color, shadow } from '@/styles/tokens';
import { Button, Icon, T } from '@/ui';

/** A message. Hers is violet and on the right. */
export const Bubble = ({ me, wide, children, style }: { me?: boolean; wide?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ maxWidth: wide ? '100%' : 286, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 24, boxShadow: '0px 8px 20px -14px rgba(74,44,140,0.5)' },
    me ? { alignSelf: 'flex-end', backgroundColor: color.violet, borderBottomRightRadius: 8 } : { alignSelf: wide ? 'stretch' : 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 8 }, style]}>
    {typeof children === 'string' ? <T selectable c={me ? 'white' : 'ink'} style={{ lineHeight: 23 }}>{children}</T> : children}
  </View>
);
export const Who = ({ children, first }: { children: string; first?: boolean }) => <T c="ink3" style={{ fontSize: 13.5, lineHeight: 19, marginLeft: 6, marginBottom: -8, marginTop: first ? 0 : 12 }}>{children}</T>;

/** Red edge, one clear step. It never waits for a person or a server. */
export const UrgentBox = ({ title, children }: { title: string; children?: string }) => (
  <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderRadius: 24, backgroundColor: '#FFF8F6', boxShadow: `0px 0px 0px 1.5px ${color.period}`, paddingVertical: children ? 18 : 12, paddingHorizontal: 18 }}>
    <Icon name="alert" c="period" />
    <View style={{ flex: 1 }}>
      <T w={700} style={{ fontSize: 16.5, lineHeight: 23 }}>{title}</T>
      {children && <T style={{ fontSize: 16.5, lineHeight: 24 }}>{children}</T>}
    </View>
  </View>
);
export const CallButton = ({ helpline }: { helpline?: boolean }) => helpline
  ? <Button icon="phone" href={`tel:${PHONE.helpline}`}>{`Call ${PHONE.helplineName}, ${PHONE.helpline}`}</Button>
  : <Button icon="phone" href={`tel:${PHONE.emergency}`}>{`Call ${PHONE.emergency}`}</Button>;

/** Takes the place of the text box when she can't write more for now. */
export const LimitNote = ({ title, children }: { title: string; children: string }) => (
  <View style={{ borderRadius: 22, paddingVertical: 18, paddingHorizontal: 20, backgroundColor: '#fff', boxShadow: shadow.hairline }}>
    <T w={600} center style={{ lineHeight: 22, marginBottom: 4 }}>{title}</T><T center style={{ fontSize: 15.5, lineHeight: 22 }}>{children}</T>
  </View>
);

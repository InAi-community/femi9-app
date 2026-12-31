import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Image, type ImageStyle, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { color, motion, paint, radius, shadow } from '@/styles/tokens';
import { ICONS, type IconName } from './icons';
import { IMAGES, type ImageName } from './images';
import { LOGO_PATH } from './logo-path';
import { Press } from './press';
import { Float, Rise, useCalm } from './motion';
import { balanced, T } from './text';

export type { IconName, ImageName };
type Tint = keyof typeof color;

/** 22 px line icon. `small` is 18 px, for arrows and buttons with a word. */
export function Icon({ name, small, size = small ? 18 : 22, c = 'ink', stroke = 1.75, fill = 'none' }: {
  name: IconName; small?: boolean; size?: number; c?: Tint; stroke?: number; fill?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color[c]} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      {ICONS[name].map(([tag, p], i) => tag === 'path' ? <Path key={i} {...p} /> : tag === 'rect' ? <Rect key={i} {...p} /> : <Circle key={i} {...p} />)}
    </Svg>
  );
}

/** A picture from assets/img. Leave `alt` empty when it only decorates. Add new ones to images.ts. */
export function Pic({ name, alt, style, fit = 'contain' }: { name: ImageName; alt?: string; style?: StyleProp<ImageStyle>; fit?: 'contain' | 'cover' }) {
  return <Image source={IMAGES[name]} resizeMode={fit} style={style} accessible={!!alt} accessibilityLabel={alt} accessibilityIgnoresInvertColors />;
}
export const Logo = ({ height, style }: { height: number; style?: StyleProp<ViewStyle> }) => (
  <View style={style} accessible accessibilityRole="image" accessibilityLabel="Femi9">
    <Svg width={(height * 290) / 364} height={height} viewBox="0 0 290 364"><Path d={LOGO_PATH} fill="#4F2A72" fillRule="evenodd" /></Svg>
  </View>
);

export interface ButtonProps {
  children: ReactNode;
  /** primary: one per screen. second: the other choice. danger: only on the last step of a delete. text: the link under a main button. */
  kind?: 'primary' | 'second' | 'danger' | 'text' | 'textDanger';
  href?: string;
  onPress?: () => void;
  /** An icon name, or your own mark such as Google's. */
  icon?: IconName | ReactNode;
  /** Replaces the label with a spinner and this word, and can't be tapped twice. */
  busy?: string | false;
  /** Looks off, but still tells her what is missing when tapped: handle that in onPress. */
  off?: boolean;
  style?: StyleProp<ViewStyle>;
}
const isIcon = (x: unknown): x is IconName => typeof x === 'string' && x in ICONS;

export function Button({ children, kind = 'primary', href, onPress, icon, busy, off, style }: ButtonProps) {
  const text = kind === 'text' || kind === 'textDanger';
  const low = useContext(LookContext) === 'sheet' && text;
  const filled = kind === 'primary' || kind === 'danger';
  const c: Tint = kind === 'textDanger' ? 'alert' : off ? 'ink2' : filled ? 'white' : 'violetDeep';
  return (
    <Press
      href={busy ? undefined : href} onPress={busy ? undefined : onPress} disabled={!!busy} scale={text || off ? 1 : 0.98}
      accessibilityState={{ disabled: !!off || !!busy, busy: !!busy }}
      style={[text ? b.text : b.btn, !text && (off ? b.off : kind === 'primary' ? b.primary : kind === 'danger' ? b.danger : b.second), low && { marginBottom: -8 }, style]}
      pressedStyle={text ? { opacity: 0.6 } : off ? null : kind === 'primary' ? b.primaryPressed : kind === 'danger' ? { backgroundColor: color.alertDeep } : { backgroundColor: color.tint }}
    >
      {busy ? <ActivityIndicator color={filled ? '#fff' : color.violet} /> : isIcon(icon) ? <Icon name={icon} c={c} /> : icon}
      <T style={{ fontSize: text ? 16 : kind === 'second' ? 17 : 18, lineHeight: 24 }} w={600} c={c}>{busy || children}</T>
    </Press>
  );
}
const b = StyleSheet.create({
  btn: { height: 56, borderRadius: radius.button, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  text: { height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primary: { backgroundColor: color.violet, backgroundImage: paint.primary, boxShadow: shadow.primary },
  primaryPressed: { backgroundImage: paint.primaryPressed, boxShadow: shadow.primaryPressed },
  danger: { backgroundColor: color.alert, boxShadow: shadow.primary },
  second: { backgroundColor: '#fff', boxShadow: shadow.second },
  off: { backgroundColor: color.off },
});

/** The bright, slightly see-through surface behind cards. */
export const glass: ViewStyle = { backgroundImage: paint.glass, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', boxShadow: shadow.glass };

/** Round icon button, 44 px. Always give a label. */
export function RoundButton({ icon, label, href, onPress, glass: g, style, disabled, c, iconSize, filled }: {
  icon: IconName; label: string; href?: string; onPress?: () => void; glass?: boolean; style?: StyleProp<ViewStyle>; disabled?: boolean; c?: Tint; iconSize?: number;
  /** Colours the shape in: a saved article, a liked post. */
  filled?: boolean;
}) {
  return (
    <Press href={href} onPress={onPress} disabled={disabled} accessibilityLabel={label}
      style={[{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, g && glass, style]} pressedStyle={{ backgroundColor: 'rgba(106,72,184,0.14)' }}>
      <Icon name={icon} c={c} size={iconSize} fill={filled ? color[c ?? 'ink'] : 'none'} />
    </Press>
  );
}

/** Words that open something: "See all". */
export const TextLink = ({ children, href, onPress, c = 'violetDeep', style }: { children: ReactNode; href?: string; onPress?: () => void; c?: Tint; style?: StyleProp<ViewStyle> }) => (
  <Press href={href} onPress={onPress} scale={1} pressedStyle={{ opacity: 0.6 }} style={[{ minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' }, style]}>
    <T style={{ fontSize: 15, lineHeight: 21 }} w={600} c={c}>{children}</T>
  </Press>
);

/** Page title. It sits close under the top bar; use `apart` when something else is above it. */
export function Title({ children, sub, center, small, apart, style }: { children: ReactNode; sub?: ReactNode; center?: boolean; small?: boolean; apart?: boolean; style?: StyleProp<ViewStyle> }) {
  const qs = useContext(LookContext) === 'qs';
  return (
    <View style={[{ marginTop: apart ? 0 : -16 }, qs && { marginTop: 16, minHeight: 136, marginBottom: 26 }, style]}>
      <T v="pageTitle" center={center} accessibilityRole="header" {...balanced} style={small && { fontSize: 27, lineHeight: 33 }}>{children}</T>
      {sub != null && <Lead center={center}>{sub}</Lead>}
    </View>
  );
}
export const Lead = ({ children, center, style }: { children: ReactNode; center?: boolean; style?: StyleProp<import('react-native').TextStyle> }) => (
  <T v="body" c="ink3" center={center} style={[{ marginTop: 12 }, style]}>{children}</T>
);

/** Which kind of page this is. Home ("hm") packs its sections tighter; Screen sets it. */
export const LookContext = createContext('');
const useHomeGap = (): ViewStyle | null => (useContext(LookContext) === 'hm' ? { marginTop: 18 } : null);

export function Section({ title, right, children, style }: { title?: ReactNode; right?: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const gap = useHomeGap();
  return (
    <View style={[gap, style]}>
      <LookContext.Provider value="">
        {title != null && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <T v="sectionTitle" accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</T>{right != null && <View style={{ marginVertical: -10 }}>{right}</View>}
          </View>
        )}
        {children}
      </LookContext.Provider>
    </View>
  );
}
export const RowsBox = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[useHomeGap(), style]}>{children}</View>;

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <LookContext.Provider value=""><View style={[glass, { borderRadius: radius.card, padding: 22 }, style]}>{children}</View></LookContext.Provider>
);
export const Note = ({ title, children, center, style }: { title?: ReactNode; children: ReactNode; center?: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ borderRadius: 22, paddingVertical: 18, paddingHorizontal: 20, backgroundColor: '#fff', boxShadow: shadow.hairline }, style]}>
    {title != null && <T w={600} center={center} style={{ lineHeight: 22, marginBottom: 4 }}>{title}</T>}
    {typeof children === 'string' ? <T center={center} style={{ fontSize: 15.5, lineHeight: 22 }}>{children}</T> : children}
  </View>
);
export const Fine = ({ children, center, style }: { children: ReactNode; center?: boolean; style?: StyleProp<import('react-native').TextStyle> }) => (
  <T v="small" c="ink3" center={center} style={style}>{children}</T>
);
export const LockLine = ({ children = 'Your logs stay yours. Never sold, never used for ads.', left }: { children?: ReactNode; left?: boolean }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }, left && { justifyContent: 'flex-start', marginTop: -10 }]}>
    <Icon name="lock" size={17} c="ink3" /><T c="ink3" style={{ fontSize: 14.5, lineHeight: 20, flexShrink: 1 }}>{children}</T>
  </View>
);
/** A light number with small words under it. */
export const Stat = ({ value, children }: { value: ReactNode; children: ReactNode }) => (
  <View style={{ flexShrink: 1 }}>
    <T w={300} style={{ fontSize: 32, lineHeight: 36, letterSpacing: -0.96 }}>{value}</T>
    <T c="ink3" style={{ fontSize: 14, lineHeight: 18 }}>{children}</T>
  </View>
);
export const Bullets = ({ items }: { items: readonly string[] }) => (
  <View style={{ gap: 14 }}>{items.map((t) => (
    <View key={t} style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.violet, marginTop: 8 }} />
      <T style={{ fontSize: 17, lineHeight: 25, flex: 1 }}>{t}</T>
    </View>
  ))}</View>
);
/** Message at the top of a page. It stays until the problem is fixed. */
export function Banner({ children, icon = 'wifi', warn, action, onAction, href, top }: {
  children: ReactNode; icon?: IconName; warn?: boolean; action?: string; onAction?: () => void; href?: string; top?: boolean;
}) {
  return (
    <View accessibilityLiveRegion="polite" style={[{
      flexDirection: 'row', alignItems: top ? 'flex-start' : 'center', gap: 12, borderRadius: 20, backgroundColor: '#fff', boxShadow: shadow.hairline, paddingVertical: 12, paddingHorizontal: 16,
    }, warn && { backgroundColor: '#FFF8F6', boxShadow: `0px 0px 0px 1.5px ${color.period}` }]}>
      <Icon name={icon} c={warn ? 'period' : 'violet'} />
      <T style={{ fontSize: 15, lineHeight: 20, flex: 1 }}>{children}</T>
      {action && <TextLink href={href} onPress={onAction}>{action}</TextLink>}
    </View>
  );
}
export const ErrorLine = ({ children }: { children: ReactNode }) => (
  <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 7, marginTop: 9, alignItems: 'flex-start' }}>
    <View style={{ marginTop: 1 }}><Icon name="alert" small c="alert" /></View>
    <T w={600} c="alert" style={{ fontSize: 14.5, lineHeight: 20, flexShrink: 1 }}>{children}</T>
  </View>
);
/** One picture, one line, one button: empty pages, errors, big moments. */
export function Moment({ pic, title, children, extra }: { pic: ImageName; title: ReactNode; children?: ReactNode; extra?: ReactNode }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Rise by={0} style={{ marginBottom: 14 }}><Float><Pic name={pic} style={{ width: 190, height: 190 }} /></Float></Rise>
      <T v="pageTitle" center accessibilityRole="header" {...balanced}>{title}</T>
      {children != null && <Lead center style={{ maxWidth: 300 }}>{children}</Lead>}
      {extra}
    </View>
  );
}
/** Grey shape while something loads. */
export function Skeleton({ h, w = '100%', r = 14, style }: { h: number; w?: ViewStyle['width']; r?: number; style?: StyleProp<ViewStyle> }) {
  const at = useState(() => new Animated.Value(0))[0];
  const still = useCalm();
  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(Animated.timing(at, { toValue: 1, duration: motion.loading, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [at, still]);
  return (
    <View accessibilityLabel="Loading" style={[{ height: h, width: w, borderRadius: r, backgroundColor: color.off, overflow: 'hidden' }, style]}>
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: '100%', backgroundImage: 'linear-gradient(90deg, rgba(246,241,253,0), #F6F1FD 50%, rgba(246,241,253,0))', transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [-300, 300] }) }] }} />
    </View>
  );
}
/** The last 7 days: ticked or not. */
export function WeekDots({ days }: { days: boolean[] }) {
  return (
    <View accessible accessibilityLabel={`${days.filter(Boolean).length} of the last 7 days`} style={{ flexDirection: 'row', gap: 12 }}>
      {days.map((d, i) => (
        <View key={i} style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.7, borderColor: d ? color.violet : '#7E6AA8', backgroundColor: d ? color.violet : 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' }}>
          {d && <Icon name="tick" size={14} stroke={3} c="white" />}
        </View>
      ))}
    </View>
  );
}

/** The dots that explain a chart. Colour never works alone: each has its own edge or a word beside it. */
export const DOTS = {
  period: { backgroundColor: color.period },
  periodLikely: { backgroundColor: color.periodSoft, borderWidth: 1.6, borderColor: color.period },
  after: { backgroundColor: color.afterPeriod },
  fertile: { backgroundColor: color.fertile, borderWidth: 1.6, borderColor: color.amber },
  before: { backgroundColor: '#F1F4FF', borderWidth: 1.6, borderColor: color.beforePeriod },
  ovulation: { backgroundColor: '#fff', borderWidth: 2, borderColor: color.amber },
  today: { backgroundColor: color.sun },
} satisfies Record<string, ViewStyle>;
export function Key({ items, wrap, left, grid }: { items: [dot: keyof typeof DOTS | ViewStyle, label: string][]; wrap?: boolean; left?: boolean; grid?: boolean }) {
  const hm = useContext(LookContext) === 'hm';
  return (
    <View style={[{ flexDirection: 'row', justifyContent: left || wrap || grid ? 'flex-start' : 'center', gap: hm ? 11 : 15 }, hm && { marginHorizontal: -14, flexWrap: 'wrap', rowGap: 6 }, (wrap || grid) && { flexWrap: 'wrap', columnGap: grid ? 0 : 24, rowGap: 12 }]}>
      {items.map(([dot, label]) => (
        <View key={label} style={[{ flexDirection: 'row', alignItems: 'center', gap: hm ? 5 : 6 }, grid && { width: '50%' }]}>
          <View style={[{ width: 11, height: 11, borderRadius: 6 }, typeof dot === 'string' ? DOTS[dot] : dot]} />
          <T c="ink3" style={{ fontSize: hm ? 14 : 14.5, lineHeight: 18 }}>{label}</T>
        </View>
      ))}
    </View>
  );
}

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, type KeyboardTypeOptions, ScrollView, type ScrollViewInstance, type StyleProp, StyleSheet, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';
import { fmtFull, fmtLong, fmtTime, type ISODate } from '@/lib/dates';
import { color, motion, radius, shadow } from '@/styles/tokens';
import { ErrorLine, Icon } from './basics';
import { buzz, isCalm } from './motion';
import { pick } from './picker';
import { Press } from './press';
import { font, scriptOf, T } from './text';

const Label = ({ children }: { children: ReactNode }) => <T w={600} style={{ fontSize: 15, lineHeight: 21, marginBottom: 8 }}>{children}</T>;
const Under = ({ error, hint }: { error?: ReactNode; hint?: ReactNode }) =>
  error ? <ErrorLine>{error}</ErrorLine> : hint ? <T c="ink3" style={{ fontSize: 14, lineHeight: 20, marginTop: 8 }}>{hint}</T> : null;

const KEYBOARD = { text: 'default', tel: 'phone-pad', decimal: 'decimal-pad', numeric: 'number-pad', email: 'email-address' } satisfies Record<string, KeyboardTypeOptions>;
interface FieldProps {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: ReactNode; error?: ReactNode;
  mode?: keyof typeof KEYBOARD; maxLength?: number; onBlur?: () => void; autoComplete?: TextInputProps['autoComplete'];
  /** A tall box for a few lines. */
  area?: boolean;
}
export function Field({ label, value, onChange, placeholder, hint, error, mode = 'text', maxLength, onBlur, autoComplete = 'off', area }: FieldProps) {
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Label>{label}</Label>
      <TextInput
        value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={color.placeholder} keyboardType={KEYBOARD[mode]} maxLength={maxLength}
        autoComplete={autoComplete} accessibilityLabel={label} multiline={area} textAlignVertical={area ? 'top' : 'center'} maxFontSizeMultiplier={1.4}
        onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); onBlur?.(); }}
        style={[f.in, f.input, { fontFamily: font(500, scriptOf(value)) }, area && { height: 180, paddingVertical: 18, lineHeight: 25 }, focus && { boxShadow: shadow.focus }, !!error && { boxShadow: shadow.error }]}
      />
      <Under error={error} hint={hint} />
    </View>
  );
}
/** Looks like a field, but only shows something. */
export const ReadField = ({ label, children }: { label: string; children: ReactNode }) => (
  <View><Label>{label}</Label><View style={f.in}><T style={{ fontSize: 17 }}>{children}</T></View></View>
);

/** Shows "18 December 2026" and opens the phone's own date picker. */
export function DateField({ label, value, onChange, min, max, hint, error, weekday }: {
  label: string; value: ISODate | ''; onChange: (v: ISODate) => void; min?: ISODate; max?: ISODate; hint?: ReactNode; error?: ReactNode; weekday?: boolean;
}) {
  const text = value ? (weekday ? `${fmtFull(value)} ${value.slice(0, 4)}` : fmtLong(value)) : 'Pick a date';
  return (
    <View>
      <Label>{label}</Label>
      <Press scale={1} accessibilityLabel={`${label}: ${text}`} onPress={() => pick({ type: 'date', value, min, max, label, onChange })} style={[f.in, !!error && { boxShadow: shadow.error }]}>
        <T c={value ? 'ink' : 'placeholder'} style={{ fontSize: 17 }}>{text}</T>
      </Press>
      <Under error={error} hint={hint} />
    </View>
  );
}
export function TimeField({ label, value, onChange, style }: { label: string; value: string; onChange: (v: string) => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      <Label>{label}</Label>
      <Press scale={1} accessibilityLabel={`${label}: ${fmtTime(value)}`} onPress={() => pick({ type: 'time', value, label, onChange })} style={f.in}><T style={{ fontSize: 17 }}>{fmtTime(value)}</T></Press>
    </View>
  );
}

/** Shakes its content when `on` turns true. */
export function Shake({ on, children, style }: { on: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const x = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!on) return;
    buzz('wrong');
    if (isCalm()) return;
    Animated.sequence([-6, 6, -6, 0].map((toValue) => Animated.timing(x, { toValue, duration: motion.shake / 4, useNativeDriver: true }))).start();
  }, [on, x]);
  return <Animated.View style={[style, { transform: [{ translateX: x }] }]}>{children}</Animated.View>;
}

/** 6 boxes, moves on by itself, and phones can fill it from the SMS. */
export function CodeBoxes({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: ReactNode }) {
  return (
    <View>
      <Shake on={!!error}>
        <View style={{ flexDirection: 'row', gap: 10 }} importantForAccessibility="no-hide-descendants">
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={[f.box, i === value.length && !error && { boxShadow: shadow.focus }, !!error && { boxShadow: shadow.error }]}><T w={400} style={{ fontSize: 26, lineHeight: 36 }}>{value[i] ?? ''}</T></View>
          ))}
        </View>
        <TextInput accessibilityLabel="6 digit code" keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} value={value} caretHidden
          onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 6))} style={{ position: 'absolute', inset: 0, opacity: 0.01, color: 'transparent' }} />
      </Shake>
      {!!error && <ErrorLine>{error}</ErrorLine>}
    </View>
  );
}

/** Text box with a round send button. */
export function Composer({ value, onChange, onSend, placeholder, busy, onStop, maxLength, disabled }: {
  value: string; onChange: (v: string) => void; onSend: () => void; placeholder: string; busy?: boolean; onStop?: () => void; maxLength?: number; disabled?: boolean;
}) {
  const send = () => { if (value.trim() && !busy && !disabled) onSend(); };
  return (
    <View style={f.composer}>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={color.placeholder} accessibilityLabel={placeholder} maxLength={maxLength}
        onSubmitEditing={send} returnKeyType="send" submitBehavior="submit" maxFontSizeMultiplier={1.4} style={[f.input, { flex: 1, fontSize: 16, height: 56, fontFamily: font(500, scriptOf(value)) }]} />
      <Press accessibilityLabel={busy ? 'Stop' : 'Send'} onPress={busy ? onStop : send} style={f.send}><Icon name={busy ? 'x' : 'send'} c="white" /></Press>
    </View>
  );
}

const ROW = 56;
interface WheelColumn { label: string; items: string[]; index: number; onChange: (i: number) => void; flex?: number }
function Column({ items, index, onChange, label, rows, flex = 1 }: WheelColumn & { rows: number }) {
  const ref = useRef<ScrollViewInstance>(null);
  const at = useRef(index);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settle = () => { if (at.current !== index) onChange(at.current); };
  useEffect(() => {
    if (at.current !== index) { at.current = index; ref.current?.scrollTo({ y: index * ROW, animated: false }); }
  }, [index, items.length]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <View style={{ flex, height: ROW * rows }} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: items[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(Math.min(items.length - 1, Math.max(0, index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}>
      <ScrollView ref={ref} nestedScrollEnabled showsVerticalScrollIndicator={false} snapToInterval={ROW} decelerationRate="fast" scrollEventThrottle={32}
        contentOffset={{ x: 0, y: index * ROW }} contentContainerStyle={{ paddingVertical: (ROW * (rows - 1)) / 2 }}
        onLayout={() => ref.current?.scrollTo({ y: at.current * ROW, animated: false })}
        onScroll={(e) => {
          at.current = Math.min(items.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ROW)));
          clearTimeout(timer.current);
          timer.current = setTimeout(settle, 120);
        }}>
        {items.map((t, i) => (
          <Press key={t} scale={1} onPress={() => onChange(i)} style={{ height: ROW, alignItems: 'center', justifyContent: 'center' }}>
            <T w={i === index ? 600 : 400} c={i === index ? 'ink' : 'placeholder'} style={{ fontSize: i === index ? 25 : 22, lineHeight: 35 }}>{t}</T>
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
/** Scroll wheels: date of birth, and the daily tip time (`short`, 3 rows). */
export function Wheel({ columns, short }: { columns: WheelColumn[]; short?: boolean }) {
  const rows = short ? 3 : 5;
  return (
    <View style={{ flexDirection: 'row', marginTop: short ? 0 : 12 }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: (ROW * (rows - 1)) / 2, height: ROW, borderRadius: radius.field, backgroundColor: '#fff', boxShadow: shadow.field }} />
      {columns.map((c) => <Column key={c.label} rows={rows} {...c} />)}
    </View>
  );
}

/** PIN dots and number pad. Calls onDone after the fourth digit. */
export function PinPad({ value, onChange, onDone, error, onFingerprint, padStyle }: {
  value: string; onChange: (v: string) => void; onDone: (pin: string) => void; error?: string; onFingerprint?: () => void; padStyle?: StyleProp<ViewStyle>;
}) {
  const press = (n: number) => {
    if (value.length >= 4) return;
    const next = value + n;
    onChange(next);
    if (next.length === 4) setTimeout(() => onDone(next), 150);
  };
  const key = (label: string, onPress: () => void, inner: ReactNode) => <Press key={label} accessibilityLabel={label} onPress={onPress} style={[f.key, { backgroundColor: 'rgba(255,255,255,0.72)' }]}>{inner}</Press>;
  const digit = (n: number) => key(String(n), () => press(n), <T w={400} style={{ fontSize: 30, lineHeight: 42 }}>{n}</T>);
  return (
    <>
      <View>
        <Shake on={!!error}>
          <View accessible accessibilityLabel={`${value.length} of 4 digits`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 20 }}>
            {[0, 1, 2, 3].map((i) => <View key={i} style={[f.pin, i < value.length && { backgroundColor: color.violet, borderColor: color.violet }, !!error && { borderColor: color.alert }]} />)}
          </View>
        </Shake>
        {!!error && <View style={{ alignItems: 'center' }}><ErrorLine>{error}</ErrorLine></View>}
      </View>
      <View style={[{ alignSelf: 'center', width: 76 * 3 + 60, flexDirection: 'row', flexWrap: 'wrap', columnGap: 30, rowGap: 16 }, padStyle]}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit)}
        {onFingerprint ? key('Use fingerprint or face', onFingerprint, <Icon name="finger" />) : <View style={f.key} />}
        {digit(0)}
        {key('Delete', () => onChange(value.slice(0, -1)), <Icon name="back" />)}
      </View>
    </>
  );
}

const f = StyleSheet.create({
  in: { flexDirection: 'row', alignItems: 'center', height: 56, borderRadius: radius.field, backgroundColor: '#fff', boxShadow: shadow.field, paddingHorizontal: 18 },
  input: { fontSize: 17, color: color.ink, outlineWidth: 0, minWidth: 0 },
  box: { flex: 1, height: 60, borderRadius: 18, backgroundColor: '#fff', boxShadow: shadow.field, alignItems: 'center', justifyContent: 'center' },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 56, borderRadius: 28, backgroundColor: '#fff', boxShadow: shadow.field, paddingLeft: 20, paddingRight: 6 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.violet, alignItems: 'center', justifyContent: 'center' },
  key: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  pin: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#7E6AA8' },
});

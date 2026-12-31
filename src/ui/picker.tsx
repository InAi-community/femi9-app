import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { createElement, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { makeISO, parts, toISO } from '@/lib/dates';
import { paint } from '@/styles/tokens';
import { Button } from './basics';

/**
 * The phone's own date and time pickers behind one call. Android has a pop-up, iPhone has a wheel that we
 * put in a small sheet, and the web preview uses the browser's.
 */
export interface PickOptions {
  type: 'date' | 'time';
  /** "2026-12-23" or "21:30". Empty: starts at today or now. */
  value: string;
  min?: string; max?: string; label: string;
  onChange: (v: string) => void;
}
const toDate = (type: PickOptions['type'], v: string) => {
  if (type === 'date') { const { y, m, d } = parts(v); return new Date(y, m - 1, d); }
  const at = new Date(); const [h, m] = v.split(':').map(Number); at.setHours(h, m, 0, 0); return at;
};
const toText = (type: PickOptions['type'], d: Date) => type === 'date' ? toISO(d) : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

const usePicker = create<{ open: PickOptions | null }>(() => ({ open: null }));

export function pick(o: PickOptions) {
  const start = o.value || (o.type === 'time' ? toText('time', new Date()) : clamp(toISO(new Date()), o.min, o.max));
  if (Platform.OS === 'android') {
    DateTimePickerAndroid.open({
      value: toDate(o.type, start), mode: o.type, is24Hour: false,
      minimumDate: o.min ? toDate('date', o.min) : undefined, maximumDate: o.max ? toDate('date', o.max) : undefined,
      onValueChange: (_: unknown, date: Date) => o.onChange(toText(o.type, date)),
    });
  } else usePicker.setState({ open: { ...o, value: start } });
}
const clamp = (v: string, min?: string, max?: string) => (min && v < min ? min : max && v > max ? max : v);

/** Sits once at the root. Only iPhone and the web preview use it. */
export function PickerHost() {
  const open = usePicker((s) => s.open);
  return open ? <PickerSheet key={open.label} {...open} /> : null;
}
function PickerSheet({ type, value, min, max, label, onChange }: PickOptions) {
  const [at, setAt] = useState(value);
  const { bottom } = useSafeAreaInsets();
  const shut = () => usePicker.setState({ open: null });
  return (
    <View style={{ position: 'absolute', inset: 0, justifyContent: 'flex-end', zIndex: 60 }}>
      <Pressable accessibilityLabel="Close" onPress={shut} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(62,38,118,0.46)' }} />
      <View accessibilityViewIsModal style={{ backgroundImage: paint.sheet, borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: 24, paddingBottom: bottom + 16, gap: 16 }}>
        {Platform.OS === 'web'
          ? createElement('input', { type, value: at, min, max, 'aria-label': label, onChange: (e: { target: { value: string } }) => e.target.value && setAt(e.target.value), style: { font: '500 20px Anek-500, sans-serif', padding: 16, borderRadius: 20, border: '1px solid #A48FD6' } })
          : (
            <DateTimePicker mode={type} display="spinner" themeVariant="light" value={toDate(type, at)} accessibilityLabel={label}
              minimumDate={min ? toDate('date', min) : undefined} maximumDate={max ? toDate('date', max) : undefined}
              onValueChange={(_: unknown, date: Date) => setAt(toText(type, date))} />
          )}
        <Button onPress={() => { shut(); onChange(at); }}>Done</Button>
      </View>
    </View>
  );
}
/** First of the month, for calendars. */
export const monthOf = (d: string) => makeISO(parts(d).y, parts(d).m, 1);

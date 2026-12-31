import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Room for the phone's own bars: notch, home indicator, Android's gesture bar or three buttons. */
export function useRoom() {
  const { top, bottom } = useSafeAreaInsets();
  return { top, bottom, /** Height of our tab bar. */ tabs: Math.max(66, bottom + 50), /** Under the last button of a page or sheet. */ foot: Math.max(24, bottom + 8) };
}
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const a = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

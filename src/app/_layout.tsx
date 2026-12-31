import { useFonts } from 'expo-font';
import { type Href, router, Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { type ReactNode, useEffect } from 'react';
import { AppState as Phone, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { GlobalSheets } from '@/components/sheets/global-sheets';
import { FRAMES, FRAMES_ON, seedFor } from '@/dev/frames';
import { DRAW_BARS, DRAWN_INSETS } from '@/dev/phone-bars';
import { hydrate, hydrateDemo, startSaving, useApp } from '@/state/store';
import { FONTS } from '@/styles/fonts';
import { color, motion } from '@/styles/tokens';
import { showToast, type Toast, ToastHost, useCalm } from '@/ui';
import { PickerHost } from '@/ui/picker';
import { SheetsContext } from '@/ui/screen';

/** What she sees if a page breaks. */
export { Crash as ErrorBoundary } from '@/components/errors/crash';

const SHEETS = <GlobalSheets />;

SplashScreen.preventAutoHideAsync().catch(() => { /* already gone */ });

/** Open to everyone, signed in or not. */
const OPEN = ['/', '/welcome', '/language', '/birthday', '/sign-in', '/name', '/consent', '/legal', '/teen', '/unlock', '/goodbye', '/status', '/screens', '/lock-screen', '/help'];
/** Under-18s can't reach these, even by link: no AI chat, no comments, no fertile or pregnancy content. */
const NOT_FOR_TEENS = ['/ask', '/community/comment', '/community/chat', '/planning', '/pregnancy', '/baby', '/menopause', '/stage'];
const under = (path: string, list: string[]) => list.some((p) => path === p || (p !== '/' && path.startsWith(`${p}/`)));

/** Where she must go instead of the page she asked for, or null. */
function useGuard(): string | null {
  const path = usePathname();
  const { loaded, demo, signedIn, stage, unlocked, settings } = useApp();
  if (!loaded) return null;
  if (!demo) {
    if (!under(path, OPEN) && !signedIn) return '/welcome';
    if (settings.lock && !unlocked && !under(path, OPEN)) return '/unlock';
    if (signedIn && !stage && ['/home', '/track', '/profile', '/ask', '/community'].includes(path)) return '/stage';
  }
  if (stage === 'teen' && under(path, NOT_FOR_TEENS)) return '/home';
  return null;
}

export default function Root() {
  const [fonts] = useFonts(FONTS);
  const loaded = useApp((s) => s.loaded);
  const { frame } = useGlobalSearchParams<{ frame?: string }>();
  const to = useGuard();
  const calm = useCalm();

  useEffect(() => {
    startSaving();
    if (FRAMES_ON && frame && FRAMES[frame]) {
      hydrateDemo(seedFor(frame));
      const toast = FRAMES[frame].ui?.toast as Toast | undefined;
      if (toast) showToast(toast);
    } else if (!useApp.getState().loaded) hydrate();
  }, [frame]);

  // App lock: asks again each time she comes back.
  useEffect(() => {
    const sub = Phone.addEventListener('change', (now) => {
      const s = useApp.getState();
      if (now === 'background' && s.settings.lock && !s.demo) useApp.setState({ unlocked: false });
    });
    return () => sub.remove();
  }, []);

  const ready = fonts && loaded;
  // Not before the pages are there, or the move is lost.
  useEffect(() => { if (ready && to) router.replace(to as Href); }, [ready, to]);
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => { /* already gone */ }); }, [ready]);
  if (!ready) return null;

  return (
    <Insets>
      <SheetsContext.Provider value={SHEETS}>
        <Stack screenOptions={{ headerShown: false, animation: calm ? 'none' : 'slide_from_right', animationDuration: motion.page, contentStyle: { backgroundColor: color.mist } }}>
          <Stack.Screen name="(tabs)" options={{ animation: calm ? 'none' : 'fade' }} />
        </Stack>
        {/* Nothing she shouldn't see shows, even for a moment, while the guard sends her on. */}
        {to && <View style={[StyleSheet.absoluteFill, { backgroundColor: color.mist }]} />}
        <ToastHost />
        <PickerHost />
      </SheetsContext.Provider>
    </Insets>
  );
}
const Insets = ({ children }: { children: ReactNode }) => (DRAW_BARS ? <SafeAreaInsetsContext.Provider value={DRAWN_INSETS}>{children}</SafeAreaInsetsContext.Provider> : <>{children}</>);

import { type Href, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { FRAMES, FRAMES_ON } from '@/dev/frames';

type Params = Record<string, string | undefined>;

/** Go back to `parent`, or put it in place of this page when she came another way (a link, a reminder). */
export const goUp = (parent: string) => router.dismissTo(parent as Href);
/**
 * Go to one of the five tabs from anywhere. push and navigate would put a second copy of all the tabs on top
 * when she is on a page above them, such as History.
 */
export const openTab = goUp;
/** Start fresh at `href`: sign-in, sign-out, the end of the questions. Back can't return to what was before. */
export function resetTo(href: string) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href as Href);
}

/**
 * Sheets live in the address (?sheet=log), so any screen can be linked with a sheet already open:
 * a reminder can open /home?sheet=log. Android's back button closes the sheet first (see sheet.tsx).
 */
export function useSheet() {
  const params = useLocalSearchParams<Params>();
  const name = params.sheet || undefined;
  const open = useCallback((sheet: string, extra?: Params) => router.setParams({ ...extra, sheet }), []);
  const close = useCallback(() => router.setParams({ sheet: undefined, frame: undefined }), []);
  /** Close the sheet and open a page, so the sheet isn't still there when she comes back. */
  const leave = useCallback((href: string) => { close(); router.push(href as Href); }, [close]);
  return { name, param: (k: string) => params[k], open, close, leave };
}

/** Android's back button, while this is on screen. */
export function useBack(onBack: () => void) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { onBack(); return true; });
    return () => sub.remove();
  }, [onBack]);
}

/**
 * Starting values for one drawing on the board, such as a half-typed code: `useFrameUi()('code', '')`.
 * It only has values when a page is opened with ?frame=A17 in a build that has the drawings switched on.
 */
export function useFrameUi() {
  const { frame } = useLocalSearchParams<Params>();
  const ui = (FRAMES_ON && frame && FRAMES[frame]?.ui) || {};
  return <V,>(key: string, fallback: V): V => (key in ui ? (ui[key] as V) : fallback);
}

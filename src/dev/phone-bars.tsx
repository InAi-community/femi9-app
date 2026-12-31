import { Platform, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { color } from '@/styles/tokens';
import { T } from '@/ui/text';

/** Web preview with ?chrome=1: draws an iPhone's bars, to compare a page with its drawing. Never on a phone. */
export const DRAW_BARS = Platform.OS === 'web' && typeof window !== 'undefined' && /[?&]chrome=1/.test(window.location?.search ?? '');
export const DRAWN_INSETS = { top: 47, bottom: 34, left: 0, right: 0 };

export function PhoneBars({ light }: { light?: boolean }) {
  if (!DRAW_BARS) return null;
  const c = light ? '#fff' : color.ink;
  return (
    <>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 47, paddingTop: 15, paddingRight: 26, paddingLeft: 34, flexDirection: 'row', justifyContent: 'space-between', pointerEvents: 'none' }}>
        <T w={600} style={{ fontSize: 17, lineHeight: 22, color: c }}>9:41</T>
        <Svg width={70} height={14} viewBox="0 0 70 14" fill={c} style={{ marginTop: 3 }}>
          <Rect x={0} y={9} width={3} height={4} rx={1} /><Rect x={5} y={6.5} width={3} height={6.5} rx={1} /><Rect x={10} y={3.5} width={3} height={9.5} rx={1} /><Rect x={15} y={1} width={3} height={12} rx={1} />
          <Path d="M31.5 12.8l-2.3-2.7a3.5 3.5 0 0 1 4.6 0z" /><Path d="M27 7.6a7 7 0 0 1 9 0M24.6 4.7a10.7 10.7 0 0 1 13.8 0" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
          <Rect x={44.5} y={1.5} width={21} height={11} rx={3.5} fill="none" stroke={c} opacity={0.55} /><Rect x={46.3} y={3.3} width={17.4} height={7.4} rx={2} /><Path d="M67.5 5v4" stroke={c} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      </View>
      <View style={{ position: 'absolute', left: '50%', marginLeft: -67, bottom: 8, width: 134, height: 5, borderRadius: 3, backgroundColor: c, zIndex: 45, pointerEvents: 'none' }} />
    </>
  );
}

import type { ReactNode } from 'react';
import { View } from 'react-native';
import { color, paint } from '@/styles/tokens';
import { buzz, type ImageName, Lead, Moment, Press, Screen, T, TopBar } from '@/ui';

/** One picture, one line, one or two buttons. */
export const MomentPage = ({ pic, title, text, back, foot }: { pic: ImageName; title: string; text: string; back?: string | true; foot: ReactNode }) => (
  <Screen foot={foot}>{back && <TopBar back={back} />}<Moment pic={pic} title={title}>{text}</Moment></Screen>
);

/** Centred title above the big round button. Its height is fixed, so the button never moves. */
export const RoundHead = ({ title, children }: { title: string; children: string }) => (
  <View style={{ marginTop: -16, minHeight: 96 }}><T v="pageTitle" center accessibilityRole="header">{title}</T><Lead center>{children}</Lead></View>
);
/** The big round button: Start, count and stop are all this one, in the same place. */
export function BigButton({ value, label, onPress, small }: { value?: string; label: string; onPress: () => void; small?: boolean }) {
  return (
    <View style={{ paddingTop: 22, paddingBottom: 14, alignItems: 'center' }}>
      <Press onPress={() => { buzz('kick'); onPress(); }} accessibilityLabel={value ? `${value} ${label}` : label} style={{ width: 220, height: 220, borderRadius: 110, alignItems: 'center', justifyContent: 'center', backgroundColor: color.violet, backgroundImage: paint.bigButton, boxShadow: '0px 0px 0px 14px rgba(255,255,255,0.45), 0px 30px 50px -16px rgba(82,50,160,0.7)' }}>
        {value ? <>
          <T c="white" w={300} style={small ? { fontSize: 64, lineHeight: 68, letterSpacing: -1.9 } : { fontSize: 84, lineHeight: 84, letterSpacing: -2.5 }}>{value}</T>
          <T c="white" w={600} style={{ fontSize: 17, lineHeight: 24 }}>{label}</T>
        </> : <T c="white" w={400} style={{ fontSize: 32, lineHeight: 45 }}>{label}</T>}
      </Press>
    </View>
  );
}

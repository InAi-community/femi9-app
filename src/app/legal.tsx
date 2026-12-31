import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Screen, Segments, T, Title, TopBar } from '@/ui';

/** TODO(legal): final wording and date come from Femi9's legal team. */
const TEXT = {
  'Privacy Policy': [
    ['What we collect', 'Your nickname, date of birth, life stage and the health logs you choose to add.'],
    ['How we use it', 'To run your trackers and reminders. We never sell your data or use it for ads.'],
    ['Where it is kept', 'In India, encrypted.'],
    ['Your choices', 'You can download your data, delete it, or withdraw consent from Profile at any time.'],
  ],
  Terms: [
    ['What Femi9 is', 'A free app to track your health and learn about your body.'],
    ['What it is not', 'It is not a doctor, a diagnosis or a birth control method. Every date is an estimate.'],
    ['Being kind', 'Messages to our team stay polite. Phone numbers and links can’t be sent.'],
  ],
} as const;
type Doc = keyof typeof TEXT;

export default function Legal() {
  const [doc, setDoc] = useState<Doc>(useLocalSearchParams().doc === 'terms' ? 'Terms' : 'Privacy Policy');
  return (
    <Screen>
      <TopBar back />
      <Title sub="Last updated [DATE]">{doc}</Title>
      <Segments options={['Privacy Policy', 'Terms']} value={doc} onChange={(d) => setDoc(d as Doc)} />
      <View style={{ gap: 16 }}>
        {TEXT[doc].flatMap(([h, p]) => [<T v="sectionTitle" accessibilityRole="header" key={h}>{h}</T>, <T key={p} style={{ fontSize: 16.5, lineHeight: 25 }}>{p}</T>])}
      </View>
    </Screen>
  );
}

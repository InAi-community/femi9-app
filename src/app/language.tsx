import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Lead, Option, Screen, Title, TopBar } from '@/ui';
import { LANGUAGES } from '@/data/languages';
import { update, useApp } from '@/state/store';

/** TODO(client): the choice is saved, but only the English words exist so far. See docs/HANDOFF.md, "Tamil and Hindi". */
export default function Language() {
  const lang = useApp((s) => s.lang);
  const { next } = useLocalSearchParams<{ next?: string }>();
  return (
    <Screen foot={<Button href={next ?? '/birthday'}>Continue</Button>}>
      <TopBar back="/welcome" />
      <View>
        <Title>Choose your language</Title>
        <Lead>மொழியைத் தேர்ந்தெடுங்கள்</Lead><Lead style={{ marginTop: 0 }}>अपनी भाषा चुनें</Lead>
      </View>
      <View style={{ gap: 14 }}>
        {LANGUAGES.map((l) => <Option key={l.id} label={l.own} hint={l.english} on={lang === l.id} onPress={() => update({ lang: l.id })} />)}
      </View>
    </Screen>
  );
}

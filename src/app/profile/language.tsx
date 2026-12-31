import { View } from 'react-native';
import { LANGUAGES } from '@/data/languages';
import { update, useApp } from '@/state/store';
import { Option, Screen, Title, TopBar } from '@/ui';

/** E22. TODO(content): the choice is saved, but only the English words exist so far. */
export default function LanguageSetting() {
  const lang = useApp((s) => s.lang);
  return (
    <Screen>
      <TopBar back="/profile" />
      <Title sub="The app changes right away.">Language</Title>
      <View style={{ gap: 14 }}>{LANGUAGES.map((l) => <Option key={l.id} label={l.own} hint={l.english} on={lang === l.id} onPress={() => update({ lang: l.id })} />)}</View>
    </Screen>
  );
}

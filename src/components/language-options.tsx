import { View } from 'react-native';
import { LANGUAGES } from '@/data/languages';
import { update, useApp } from '@/state/store';
import { Option } from '@/ui';

/** The three languages, at sign-up and in Profile. TODO(content): the choice is saved, but only the English words exist so far. */
export function LanguageOptions() {
  const lang = useApp((s) => s.lang);
  return <View style={{ gap: 14 }}>{LANGUAGES.map((l) => <Option key={l.id} label={l.own} hint={l.english} on={lang === l.id} onPress={() => update({ lang: l.id })} />)}</View>;
}

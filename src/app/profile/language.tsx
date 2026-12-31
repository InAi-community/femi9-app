import { LanguageOptions } from '@/components/language-options';
import { Screen, Title, TopBar } from '@/ui';

/** E22 */
export default function LanguageSetting() {
  return (
    <Screen>
      <TopBar back="/profile" />
      <Title sub="The app changes right away.">Language</Title>
      <LanguageOptions />
    </Screen>
  );
}

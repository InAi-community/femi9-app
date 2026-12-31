import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { LanguageOptions } from '@/components/language-options';
import { Button, Lead, Screen, Title, TopBar } from '@/ui';

export default function Language() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return (
    <Screen foot={<Button href={next ?? '/birthday'}>Continue</Button>}>
      <TopBar back="/welcome" />
      <View>
        <Title>Choose your language</Title>
        <Lead>மொழியைத் தேர்ந்தெடுங்கள்</Lead><Lead style={{ marginTop: 0 }}>अपनी भाषा चुनें</Lead>
      </View>
      <LanguageOptions />
    </Screen>
  );
}

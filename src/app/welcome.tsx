import { useWindowDimensions, View } from 'react-native';
import { Button, Lead, Logo, Pic, Screen, T, useRoom } from '@/ui';

export default function Welcome() {
  const { height } = useWindowDimensions();
  const { top, foot } = useRoom();
  return (
    <Screen look="welcome"
      under={<>
        <Pic name="welcome-fade" fit="cover" alt="A glowing lavender moon above soft clouds" style={{ position: 'absolute', left: '-13.4%', top: 0, width: '126.7%', height: height * 0.78 }} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: '41.5%', bottom: 0, backgroundImage: 'linear-gradient(180deg, rgba(246,240,254,0), rgba(246,240,254,0.86) 32%, #F9F6FE 62%)' }} />
        <Logo height={50} style={{ position: 'absolute', left: 24, top: top + 15 }} />
      </>}
      over={
        <>
        {/* For trying the app: every screen with sample data. Never in the real app. */}
        {!!process.env.EXPO_PUBLIC_TEST_BUILD && <View style={{ position: 'absolute', right: 24, top: top + 18 }}><Button kind="text" href="/screens">All screens (test)</Button></View>}
        <View style={{ position: 'absolute', left: 24, right: 24, bottom: foot + 4 }}>
          <T w={500} accessibilityRole="header" style={{ fontSize: 43, lineHeight: 44, letterSpacing: -1.1 }}>{'Your body,\nyour stages,\nyour pace.'}</T>
          <Lead style={{ fontSize: 17, marginTop: 14, marginBottom: 30 }}>Period to pregnancy to menopause, in one private place.</Lead>
          <Button href="/language">Get started</Button>
          <Button kind="text" href="/sign-in">I already have an account</Button>
        </View>
        </>
      } />
  );
}

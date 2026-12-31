import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Banner, Button, Lead, LockLine, Pic, resetTo, Row, Rows, Screen, SheetFrame, T, Title, TopBar, useFrameUi, useSheet } from '@/ui';
import { APPLE_MARK } from '@/ui/icons';
import { auth, MOCK_GOOGLE } from '@/services/auth';
import { update, useApp } from '@/state/store';
import { color } from '@/styles/tokens';

const Google = ({ size = 22 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path fill="#4285F4" d="M45 24.500c0-1.600-.1-2.700-.4-4H24v7.300h12c-.2 2-1.500 4.900-4.400 6.900l6.800 5.200C42.500 36.200 45 30.900 45 24.500z" /><Path fill="#34A853" d="M24 46c5.900 0 10.800-1.900 14.400-5.300l-6.800-5.300c-1.900 1.300-4.300 2.200-7.600 2.200-5.800 0-10.700-3.800-12.400-9.100l-7 5.400C8.200 41 15.500 46 24 46z" /><Path fill="#FBBC05" d="M11.600 28.500a13.500 13.500 0 0 1 0-8.900l-7-5.500a22 22 0 0 0 0 19.800z" /><Path fill="#EA4335" d="M24 10.400c4.100 0 6.900 1.800 8.400 3.300l6.100-6C34.800 4.200 29.900 2 24 2 15.500 2 8.200 6.900 4.600 14.100l7 5.500C13.300 14.200 18.200 10.400 24 10.400z" />
  </Svg>
);
const Apple = () => <Svg width={21} height={21} viewBox="0 0 24 24" fill={color.ink}><Path d={APPLE_MARK} /></Svg>;

/** 18 and over. The Google sheet is a stand-in: the real one belongs to Google. */
export default function SignIn() {
  const ui = useFrameUi();
  const { name, open, close } = useSheet();
  const returning = useApp((s) => !!s.stage && !!s.consent.at);
  const [failed, setFailed] = useState<'Google' | 'Apple' | null>(ui('failed', false) ? 'Google' : null);
  const [busy, setBusy] = useState(false);
  const finish = async (provider: 'google' | 'apple') => {
    if (busy) return;
    setBusy(true);
    try {
      await auth.signIn(provider);
      close();
      if (returning) { update({ signedIn: true }); resetTo('/home'); } else router.push('/name');
    } catch {
      setFailed(provider === 'apple' ? 'Apple' : 'Google');
      close();
    }
    setBusy(false);
  };
  return (
    <>
      <Screen>
        <TopBar back="/birthday" />
        {failed ? <Banner icon="alert" warn>{`${failed} sign-in didn’t finish. Please try again.`}</Banner> : <Pic name="v-moon" style={{ width: 230, height: 230, alignSelf: 'center', marginTop: -4, marginBottom: -20 }} />}
        <Title apart sub="Sign in once, and your history comes with you if you change phones.">Keep your logs safe</Title>
        <View style={{ gap: 16 }}>
          <Button kind="second" icon={<Google />} onPress={() => open('google')}>{failed === 'Google' ? 'Try Google again' : 'Continue with Google'}</Button>
          {/* Apple's rule: an iPhone app with Google sign-in must offer Apple too. Android doesn't show it. */}
          {Platform.OS !== 'android' && <Button kind="second" icon={<Apple />} busy={busy && !name && 'Signing in'} onPress={() => finish('apple')}><T c="ink">Continue with Apple</T></Button>}
        </View>
        {!failed && <LockLine>We never post, and we never see your password.</LockLine>}
      </Screen>
      {name === 'google' && (
        <SheetFrame label="Choose an account" onClose={close}>
          <View style={{ alignItems: 'center', marginTop: 6 }}><Google size={34} /><T center style={{ fontSize: 24, lineHeight: 30, letterSpacing: -0.48, marginTop: 12 }}>Choose an account</T><Lead center style={{ marginTop: 4, lineHeight: 22.4 }}>to continue to Femi9</Lead></View>
          <Rows style={{ marginTop: 24 }}>
            <Row icon="user" title={MOCK_GOOGLE.name} sub={MOCK_GOOGLE.email} onPress={() => finish('google')} />
            <Row icon="plus" title="Use another account" onPress={() => finish('google')} />
          </Rows>
        </SheetFrame>
      )}
    </>
  );
}

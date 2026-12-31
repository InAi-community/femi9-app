import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import { LANGUAGES } from '@/data/languages';
import { STAGES } from '@/data/stages';
import { auth } from '@/services/auth';
import { useApp } from '@/state/store';
import { Button, Card, Fine, type ImageName, Pic, resetTo, Row, Rows, Screen, Sheet, T, TabTitle, useSheet } from '@/ui';

/** E20 and E36. Under 18s can't change their stage. */
export default function Profile() {
  const { profile, stage, lang } = useApp();
  const { name, open, close } = useSheet();
  const here = useIsFocused();
  const s = STAGES[stage ?? 'wellness'];
  // Her logs stay on this phone and are there again after she signs in.
  const logOut = () => {
    close();
    auth.signOut().catch(() => { /* offline: the server ends it later */ });
    useApp.setState({ signedIn: false, unlocked: false });
    resetTo('/welcome');
  };
  return (
    <>
      <Screen tab="Profile">
        <TabTitle>{profile.name || 'Profile'}</TabTitle>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Pic name={s.image as ImageName} style={{ width: 60, height: 60 }} />
            <View style={{ flex: 1 }}><Fine>Your stage</Fine><T w={700} style={{ fontSize: 19, lineHeight: 25 }}>{s.name}</T></View>
          </View>
          {stage !== 'teen' && <Button kind="second" href="/stage/change" style={{ marginTop: 18 }}>Change stage</Button>}
        </Card>
        <Rows>
          <Row icon="user" title="My details" sub="Name, date of birth" href="/profile/details" />
          <Row icon="save" title="Saved" sub="Tips and articles you kept" href="/saved" />
          <Row icon="globe" title="Language" value={LANGUAGES.find((l) => l.id === lang)?.own} href="/profile/language" />
          <Row icon="bell" title="Notifications" href="/profile/notifications" />
          <Row icon="lock" title="Privacy and security" href="/profile/privacy" />
          <Row icon="help" title="Help and contact" href="/help" />
          <Row title="Log out" onPress={() => open('logout')} />
        </Rows>
      </Screen>
      {here && name === 'logout' && (
        <Sheet firm title="Log out?" sub="Your logs stay safe. Sign in again to see them."
          actions={<><Button onPress={logOut}>Log out</Button><Button kind="second" onPress={close}>Stay signed in</Button></>} />
      )}
    </>
  );
}

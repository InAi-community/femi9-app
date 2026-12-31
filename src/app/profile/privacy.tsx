import { router } from 'expo-router';
import { View } from 'react-native';
import { setSettings } from '@/state/actions';
import { useApp } from '@/state/store';
import { LockLine, openTab, RoundButton, Row, Rows, Screen, showToast, SwitchRow, Title, TopBar } from '@/ui';

/** E26 and E30. */
export default function Privacy() {
  const { lock, hidePreview } = useApp((s) => s.settings);
  const teen = useApp((s) => s.stage === 'teen');
  const setLock = (on: boolean) => {
    if (on) return router.push('/profile/pin');
    setSettings({ lock: false, pinHash: null });
    showToast({ text: 'App lock is off', icon: 'lock' });
  };
  return (
    <Screen look="calm">
      <TopBar back="/profile" />
      <Title>Privacy and security</Title>
      <Rows>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><SwitchRow icon="finger" title="App lock" sub="Fingerprint or PIN" on={lock} onChange={setLock} /></View>
          {lock && <RoundButton icon="next" iconSize={18} label="Change your PIN" href="/profile/pin" style={{ marginLeft: 3, marginRight: -13 }} />}
        </View>
        {/* TODO(native): expo-screen-capture (Android FLAG_SECURE, an iPhone cover view) reads this setting. */}
        <SwitchRow icon="eye" title="Hide app preview" sub="Blank when you switch apps" on={hidePreview} onChange={(on) => setSettings({ hidePreview: on })} />
      </Rows>
      <Rows>
        <Row icon="down" title="Download my information" href="/profile/download" />
        {!teen && <Row icon="chat" title="Delete my AI chats" onPress={() => openTab('/ask?sheet=delete-chats')} />}
        <Row icon="no" title="Withdraw consent" sub="Stop using my health logs" href="/profile/withdraw" />
        <Row icon="trash" danger title="Delete my account" href="/profile/delete" />
      </Rows>
      <LockLine>Stored securely in India. Never sold, never used for ads.</LockLine>
    </Screen>
  );
}

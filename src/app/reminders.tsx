import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Fine, glass, Icon, Pic, Screen, SystemDialog, T, Title, TopBar, useSheet } from '@/ui';
import { fmtFull, fmtTime } from '@/lib/dates';
import { device } from '@/services/device';
import { setSettings } from '@/state/actions';
import { useNow, useToday } from '@/state/store';
import { paint } from '@/styles/tokens';

export default function Reminders() {
  const { name, open, leave } = useSheet();
  const day = useToday();
  const time = fmtTime(useNow()).split(' ')[0];
  const ask = async () => { setSettings({ phonePermission: await device.askForNotifications() }); router.push('/stage'); };
  return (
    <>
      {/* The phone shows its own question. The drawn one (?sheet=permission) is only for the web preview. */}
      <Screen foot={<><Button onPress={() => (process.env.EXPO_OS === 'web' ? open('permission') : ask())}>Allow notifications</Button><Button kind="text" href="/stage">Not now</Button></>}>
        <TopBar back="/consent" />
        <Title sub="At most three a day. None between 10 pm and 8 am.">Can we send you reminders?</Title>
        <View style={{ borderRadius: 32, overflow: 'hidden', backgroundImage: paint.lockScreen, paddingTop: 26, paddingHorizontal: 16, paddingBottom: 28 }}>
          <Pic name="v-moon" style={{ position: 'absolute', left: 176, top: -60, width: 230, height: 230, opacity: 0.3 }} />
          <T center c="white" style={{ fontSize: 15, lineHeight: 21 }}>{fmtFull(day)}</T>
          <T center c="white" w={300} style={{ fontSize: 76, lineHeight: 84, letterSpacing: -2.3 }}>{time}</T>
          <View style={[glass, { marginTop: 20, borderRadius: 22, backgroundImage: 'none', backgroundColor: 'rgba(255,255,255,0.9)', paddingVertical: 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 13 }]}>
            <Icon name="bell" c="violet" /><T w={700} style={{ flex: 1 }}>You have a new update</T><Fine>now</Fine>
          </View>
        </View>
        <Fine center>Your lock screen never mentions periods or pregnancy.</Fine>
      </Screen>
      {name === 'permission' && (
        <SystemDialog title="“Femi9” would like to send you notifications" text="You can change this any time in Settings."
          buttons={[
            { label: 'Don’t allow', onPress: () => { setSettings({ phonePermission: 'denied' }); leave('/stage'); } },
            { label: 'Allow', onPress: () => { setSettings({ phonePermission: 'granted' }); leave('/stage'); } },
          ]} />
      )}
    </>
  );
}

import { useState } from 'react';
import { Linking, View } from 'react-native';
import { fmtTime } from '@/lib/dates';
import { device } from '@/services/device';
import { setSettings } from '@/state/actions';
import { useApp } from '@/state/store';
import { Banner, Button, Fine, Row, Rows, Screen, Section, Sheet, showToast, SwitchRow, TimeField, Title, TopBar, useSheet, Wheel } from '@/ui';

/** "10 pm", or "10:30 pm" */
const short = (t: string) => fmtTime(t).replace(':00', '');

/** E23 to E25. TODO(backend): the server sends the messages and must follow these settings. */
export default function NotificationSettings() {
  const settings = useApp((s) => s.settings);
  const teen = useApp((s) => s.stage === 'teen');
  const { name, open } = useSheet();
  const off = settings.phonePermission !== 'granted';
  const turnOn = async () => {
    const phonePermission = await device.askForNotifications();
    setSettings({ phonePermission });
    // After a "no", the phone doesn't ask again: only its own settings can change it.
    if (phonePermission === 'denied') Linking.openSettings().catch(() => showToast({ text: 'Open your phone settings to turn them on.', icon: 'bell' }));
  };
  return (
    <>
      <Screen look="calm">
        <TopBar back="/profile" />
        <Title sub="At most three a day.">Notifications</Title>
        {off && <Banner icon="bell" action="Turn on" onAction={turnOn}>Notifications are off in your phone settings.</Banner>}
        <Rows style={off && { opacity: 0.55 }}>
          <SwitchRow title="Daily tip" sub="One short tip" on={settings.dailyTip} onChange={(dailyTip) => setSettings({ dailyTip })} />
          <SwitchRow title="Tracker reminders" sub="Dates, check-ups and logs" on={settings.trackerReminders} onChange={(trackerReminders) => setSettings({ trackerReminders })} />
          <SwitchRow title={teen ? 'Community' : 'Community and offers'} sub={teen ? 'New posts' : 'New posts and replies'} on={settings.community} onChange={(community) => setSettings({ community })} />
        </Rows>
        <Section title="Timing">
          <Rows>
            <Row title="Daily tip arrives at" value={fmtTime(settings.tipTime)} onPress={() => open('tip-time')} />
            <Row title="Quiet hours" value={`${short(settings.quietFrom)} to ${short(settings.quietTo)}`} onPress={() => open('quiet')} />
          </Rows>
        </Section>
        <Fine>Messages never mention periods, pads or pregnancy.</Fine>
      </Screen>
      {name === 'tip-time' && <TipTime />}
      {name === 'quiet' && <Quiet />}
    </>
  );
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = ['00', '15', '30', '45'];
function TipTime() {
  const { close } = useSheet();
  const { tipTime, quietFrom, quietTo } = useApp((s) => s.settings);
  const [h, m] = tipTime.split(':').map(Number);
  const [hour, setHour] = useState((h + 11) % 12);
  const [minute, setMinute] = useState(Math.min(3, Math.round(m / 15)));
  const [half, setHalf] = useState(h < 12 ? 0 : 1);
  const save = () => {
    const time = `${String(((hour + 1) % 12) + half * 12).padStart(2, '0')}:${MINUTES[minute]}`;
    const quiet = quietFrom < quietTo ? time >= quietFrom && time < quietTo : time >= quietFrom || time < quietTo;
    if (quiet) return showToast({ text: `That is in your quiet hours, ${short(quietFrom)} to ${short(quietTo)}.`, icon: 'moon' });
    setSettings({ tipTime: time });
    close();
    showToast(`Your tip arrives at ${fmtTime(time)}`);
  };
  return (
    <Sheet title="When should the tip arrive?" actions={<Button onPress={save}>Save</Button>}>
      <Wheel short columns={[{ label: 'Hour', items: HOURS, index: hour, onChange: setHour }, { label: 'Minutes', items: MINUTES, index: minute, onChange: setMinute }, { label: 'Morning or evening', items: ['am', 'pm'], index: half, onChange: setHalf }]} />
    </Sheet>
  );
}
function Quiet() {
  const { close } = useSheet();
  const { quietFrom, quietTo } = useApp((s) => s.settings);
  const [from, setFrom] = useState(quietFrom);
  const [to, setTo] = useState(quietTo);
  const save = () => { setSettings({ quietFrom: from, quietTo: to }); close(); showToast('Quiet hours saved'); };
  return (
    <Sheet title="Quiet hours" sub="We send nothing between these times." actions={<Button onPress={save}>Save</Button>}>
      <View style={{ flexDirection: 'row', gap: 14 }}><TimeField style={{ flex: 1 }} label="From" value={from} onChange={setFrom} /><TimeField style={{ flex: 1 }} label="To" value={to} onChange={setTo} /></View>
    </Sheet>
  );
}

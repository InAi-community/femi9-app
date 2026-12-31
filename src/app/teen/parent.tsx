import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Note, Screen, showToast, Title, TopBar } from '@/ui';
import { formatPhone, localPhone, parentPhoneError } from '@/lib/validate';
import { auth } from '@/services/auth';
import { setProfile } from '@/state/actions';
import { useApp } from '@/state/store';

export default function TeenParent() {
  const p = useApp((s) => s.profile);
  const [name, setName] = useState(p.parentName);
  const [phone, setPhone] = useState(p.parentPhone);
  const same = !!phone && localPhone(phone) === localPhone(p.phone);
  const [tried, setTried] = useState(same);
  const [busy, setBusy] = useState(false);
  const error = parentPhoneError(phone, p.phone);
  const ready = !!name.trim() && !error;
  const send = async () => {
    setTried(true);
    if (!ready) return;
    setBusy(true);
    try {
      await auth.sendCode(phone);
      setProfile({ parentName: name.trim(), parentPhone: localPhone(phone) });
      router.push('/teen/parent-code');
    } catch { showToast({ text: 'You’re offline. Connect and try again.', icon: 'wifi' }); }
    setBusy(false);
  };
  return (
    <Screen foot={<Button off={!ready} busy={busy && 'Sending'} onPress={send}>I agree, send the code</Button>}>
      <TopBar back="/name" />
      <Title sub="We’ll send them a code, so they know you’re using the app.">Now, a parent or guardian</Title>
      <View style={{ gap: 24 }}>
        <Field label="Their name" placeholder="Full name" value={name} onChange={setName} error={tried && !name.trim() && 'Please add their name.'} />
        <Field label="Their mobile number" mode="tel" placeholder="+91" value={formatPhone(phone)} onChange={(v) => { setPhone(v); setTried(false); }} onBlur={() => phone && setTried(true)} error={tried && error} />
      </View>
      {/* TODO(legal): whether a parent can ever see logs is for Femi9's legal advisor. */}
      {!(tried && error) && <Note title="What they will see">That you want to use Femi9 to track your period. They won’t see your logs.</Note>}
    </Screen>
  );
}

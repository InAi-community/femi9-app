import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Field, LockLine, Screen, Title, TopBar, useFrameUi } from '@/ui';
import { formatPhone, localPhone, phoneError } from '@/lib/validate';
import { auth } from '@/services/auth';
import { setProfile } from '@/state/actions';
import { useApp } from '@/state/store';

/** Under 18 only. */
export default function TeenNumber() {
  const ui = useFrameUi();
  const saved = useApp((s) => s.profile.phone);
  const [phone, setPhone] = useState(ui('phone', saved));
  const [error, setError] = useState<string | null>(ui('phone', '') ? phoneError(phone) : null);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const problem = phoneError(phone);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await auth.sendCode(phone);
      setProfile({ phone: localPhone(phone) });
      router.push('/teen/code');
    } catch { setError('You’re offline. Connect and try again.'); }
    // The page stays under the next one, so Back must find the button ready.
    setBusy(false);
  };
  return (
    <Screen foot={<Button off={!!phoneError(phone)} busy={busy && 'Sending'} onPress={send}>Send code</Button>}>
      <TopBar back="/birthday" />
      <Title sub="We’ll send a 6 digit code to check it’s you.">What’s your mobile number?</Title>
      <Field label="Mobile number" mode="tel" autoComplete="tel" placeholder="+91" value={formatPhone(phone)} error={error} onChange={(v) => { setPhone(v); setError(null); }}
        onBlur={() => phone && setError(phoneError(phone))} />
      {!error && <LockLine left>We never share your number.</LockLine>}
    </Screen>
  );
}

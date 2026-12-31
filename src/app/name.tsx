import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Field, Screen, Title, TopBar } from '@/ui';
import { setProfile } from '@/state/actions';
import { isTeen } from '@/lib/validate';
import { useApp, useToday } from '@/state/store';

export default function Name() {
  const today = useToday();
  const dob = useApp((s) => s.profile.dob);
  // The board never asks a teen her name, but her parent's page uses it, so she gets this page too.
  const teen = !!dob && isTeen(dob, today);
  const [name, setName] = useState(useApp((s) => s.profile.name));
  const [error, setError] = useState('');
  const go = () => {
    if (!name.trim()) return setError('Please add a name. A nickname is fine.');
    setProfile({ name: name.trim() });
    router.push(teen ? '/teen/parent' : '/consent');
  };
  return (
    <Screen foot={<Button off={!name.trim()} onPress={go}>Continue</Button>}>
      <TopBar back={teen ? '/teen/number' : '/sign-in'} />
      <Title sub="A nickname is fine. Our team only ever sees this name.">What should we call you?</Title>
      <Field label="Nickname" value={name} maxLength={30} error={error} onChange={(v) => { setName(v); setError(''); }} />
    </Screen>
  );
}

import { useState } from 'react';
import { View } from 'react-native';
import { QUESTIONS } from '@/data/questions';
import { dobError, isTeen } from '@/lib/validate';
import { setProfile } from '@/state/actions';
import { update, useApp, useToday } from '@/state/store';
import { radius, shadow } from '@/styles/tokens';
import { Button, DateField, Field, goUp, Options, Press, Screen, Sheet, showToast, T, Title, TopBar, useSheet } from '@/ui';

const PICKS = { 'your-day': 'Your day', diet: 'Diet' } as const;
type PickId = keyof typeof PICKS;

/** E21. Nothing changes until she taps Save changes. */
export default function Details() {
  const today = useToday();
  const { profile, answers, stage } = useApp();
  const teen = stage === 'teen';
  const { name: sheet, open, close } = useSheet();
  const [name, setName] = useState(profile.name);
  const [dob, setDob] = useState(profile.dob ?? '');
  const [picks, setPicks] = useState<Record<PickId, string>>(() => ({ 'your-day': String(answers['your-day'] ?? ''), diet: String(answers.diet ?? '') }));
  const [error, setError] = useState('');

  const save = () => {
    if (!name.trim()) return setError('name');
    if (dob && dob !== profile.dob) {
      const bad = dobError(dob, today);
      if (bad) return setError(bad);
      // A birth date moves her between Teen Care and the adult app, so it can't be changed by herself here.
      if (isTeen(dob, today) !== teen) return setError('This date changes your stage. Please write to us in Help and contact.');
    }
    setProfile({ name: name.trim(), dob: dob || profile.dob });
    if (!teen) update((s) => ({ answers: { ...s.answers, ...Object.fromEntries(Object.entries(picks).filter(([, v]) => v)) } }));
    goUp('/profile');
    showToast('Your details are saved');
  };
  const picking = (sheet && sheet in PICKS ? sheet : null) as PickId | null;
  return (
    <>
      <Screen foot={<Button onPress={save}>Save changes</Button>}>
        <TopBar back="/profile" />
        <Title>My details</Title>
        <View style={{ gap: 24 }}>
          <Field label="Nickname" value={name} maxLength={30} onChange={(v) => { setName(v); setError(''); }} error={error === 'name' ? 'Please add a name we can call you.' : null} />
          <DateField label="Date of birth" value={dob} max={today} onChange={(v) => { setDob(v); setError(''); }} error={error && error !== 'name' ? error : null} />
          {!teen && (Object.keys(PICKS) as PickId[]).map((id) => (
            <View key={id}>
              <T w={600} style={{ fontSize: 15, lineHeight: 21, marginBottom: 8 }}>{PICKS[id]}</T>
              <Press scale={1} accessibilityLabel={`${PICKS[id]}: ${picks[id] || 'not set'}`} onPress={() => open(id)} style={{ height: 56, borderRadius: radius.field, backgroundColor: '#fff', boxShadow: shadow.field, paddingHorizontal: 18, justifyContent: 'center' }}>
                <T c={picks[id] ? 'ink' : 'placeholder'} style={{ fontSize: 17 }}>{picks[id] || 'Pick one'}</T>
              </Press>
            </View>
          ))}
        </View>
      </Screen>
      {picking && (
        <Sheet title={QUESTIONS[picking].title} actions={<Button onPress={close}>Done</Button>}>
          <Options options={QUESTIONS[picking].choices ?? []} value={picks[picking]} onChange={(v) => setPicks({ ...picks, [picking]: v })} />
        </Sheet>
      )}
    </>
  );
}

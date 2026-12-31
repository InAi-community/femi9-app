import { Redirect } from 'expo-router';
import { DOCTOR_SIGNS, DOCTOR_SIGNS_TEEN } from '@/data/content';
import { PHONE } from '@/data/limits';
import { useApp } from '@/state/store';
import { Bullets, Button, Note, Screen, Title, TopBar } from '@/ui';

/** C24. Pregnancy has its own danger signs. */
export default function Doctor() {
  const stage = useApp((s) => s.stage);
  if (stage === 'pregnancy') return <Redirect href="/pregnancy/doctor" />;
  return (
    <Screen foot={<Button icon="phone" href={`tel:${PHONE.emergency}`}>Call {PHONE.emergency}</Button>}>
      <TopBar back />
      <Title sub="Go soon if you notice any of these.">When to see a doctor</Title>
      <Bullets items={stage === 'teen' ? DOCTOR_SIGNS_TEEN : DOCTOR_SIGNS} />
      <Note title="Is it urgent?">If you feel faint, or the bleeding or pain is severe, go to the nearest hospital now.</Note>
    </Screen>
  );
}

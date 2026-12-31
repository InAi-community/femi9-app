import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { RoundHead } from '@/components/stages/parts';
import { addMonths } from '@/lib/dates';
import { saveAnswer } from '@/state/actions';
import { useApp, useToday } from '@/state/store';
import { Button, DateField, goUp, Pic, Screen, TopBar } from '@/ui';

/** D26. Always asks the questions: this is a new baby, even if she has others here. */
export default function Born() {
  const today = useToday();
  const name = useApp((s) => s.profile.name);
  const [dob, setDob] = useState(today);
  const move = () => { saveAnswer('baby-birth', { dob }); router.push('/questions/baby-birth'); };
  return (
    <Screen foot={<><Button onPress={move}>Move to Motherhood and Baby</Button><Button kind="text" onPress={() => goUp('/home')}>Not now</Button></>}>
      <TopBar back="/home" />
      <Pic name="v-stages-5" style={{ width: 150, height: 150, alignSelf: 'center', marginTop: -20, marginBottom: -10 }} />
      <View style={{ marginTop: 16, marginBottom: -26 }}><RoundHead title={`Congratulations, ${name}`}>When was your baby born?</RoundHead></View>
      <DateField weekday label="Date of birth" value={dob} min={addMonths(today, -3)} max={today} onChange={setDob} />
    </Screen>
  );
}

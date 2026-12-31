import { useState } from 'react';
import { View } from 'react-native';
import { savedToast } from '@/components/sheets/after-save';
import { LIMITS } from '@/data/limits';
import { SYMPTOMS_PREGNANCY, SYMPTOMS_PREGNANCY_ALL } from '@/data/lists';
import { isHighBP } from '@/lib/pregnancy';
import { numberIn } from '@/lib/validate';
import { get, stamp, update, useApp } from '@/state/store';
import { Button, Chips, Field, goUp, Screen, Section, Title, TopBar, useFrameUi } from '@/ui';

/** D16. The last numbers show as a hint, never filled in, so an old reading is not saved as a new one. */
export default function PregnancyLog() {
  const ui = useFrameUi();
  const vitals = useApp((s) => s.vitals);
  const lastWeight = vitals.findLast((v) => v.weight)?.weight;
  const lastBP = vitals.findLast((v) => v.upper);
  const [weight, setWeight] = useState(ui('weight', ''));
  const [upper, setUpper] = useState(ui('upper', ''));
  const [lower, setLower] = useState(ui('lower', ''));
  const [symptoms, setSymptoms] = useState<string[]>(ui('symptoms', []));
  const [all, setAll] = useState(false);
  const [tried, setTried] = useState(false);
  const empty = !weight && !upper && !lower && !symptoms.length;
  const badWeight = !!weight && !numberIn(weight, LIMITS.weightKg.min, LIMITS.weightKg.max) && `Between ${LIMITS.weightKg.min} and ${LIMITS.weightKg.max} kg.`;
  const halfBP = !!upper !== !!lower;
  const badBP = halfBP ? 'Add both numbers.' : !!upper && (Number(lower) <= 0 || Number(upper) <= Number(lower)) && 'The upper number is the bigger one.';
  const save = () => {
    if (empty || badWeight || badBP) return setTried(true);
    const before = get().vitals;
    const n = (s: string) => (s ? Number(s) : undefined);
    update({ vitals: [...before, { at: stamp(), weight: n(weight), upper: n(upper), lower: n(lower), symptoms }] });
    if (isHighBP(n(upper), n(lower))) return goUp('/track?sheet=high-bp');
    goUp('/track');
    savedToast({ undo: () => update({ vitals: before }) });
  };
  return (
    <Screen foot={<Button off={empty || !!badWeight || !!badBP} onPress={save}>Save</Button>}>
      <TopBar back="/track" />
      <Title>Log today</Title>
      <View style={{ gap: 24 }}>
        <Field label="Weight, kg" mode="decimal" maxLength={5} placeholder={lastWeight ? `Last time ${lastWeight}` : 'Optional'} value={weight} onChange={setWeight} error={tried && (badWeight || (empty && 'Add a number or a symptom first.'))} />
        <View>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ flex: 1 }}><Field label="BP, upper" mode="numeric" maxLength={3} placeholder={lastBP ? `Last ${lastBP.upper}` : 'Optional'} value={upper} onChange={setUpper} error={tried && badBP} /></View>
            <View style={{ flex: 1 }}><Field label="BP, lower" mode="numeric" maxLength={3} placeholder={lastBP ? `Last ${lastBP.lower}` : 'Optional'} value={lower} onChange={setLower} /></View>
          </View>
        </View>
      </View>
      <Section title="Symptoms"><Chips options={all ? SYMPTOMS_PREGNANCY_ALL : SYMPTOMS_PREGNANCY} value={symptoms} onChange={setSymptoms} more={all ? undefined : () => setAll(true)} /></Section>
    </Screen>
  );
}

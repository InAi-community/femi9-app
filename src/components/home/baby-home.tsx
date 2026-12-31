import { View } from 'react-native';
import { ageLabel, babyMonths, babyWeeks, vaccineList } from '@/lib/baby';
import { fmtDayMonth, fmtFull, plural } from '@/lib/dates';
import { LIMITS } from '@/data/limits';
import { useBaby } from '@/state/selectors';
import { useApp, useToday } from '@/state/store';
import type { Answer } from '@/state/types';
import { Button, Lead, Moonglow, Press, Row, Rows, Screen, Section, T, useSheet } from '@/ui';
import { shadow } from '@/styles/tokens';
import { BabyBubble, Big, Greeting, SideScroll } from './shared';

/** One field of a saved answer, or ''. */
const text = (a: Answer | undefined, key: string) => (a && typeof a === 'object' && !Array.isArray(a) ? a[key] ?? '' : '');

/** D27 */
export function BabyHome() {
  const baby = useBaby();
  const today = useToday();
  const { open } = useSheet();
  const answers = useApp((s) => s.answers);
  if (!baby) {
    return (
      <Screen tab="Home" under={<Moonglow />}>
        <Greeting />
        <BabyBubble image="v-stages-5" size={200} pic={150} />
        <Big line="A name and a birth date are enough to start.">Tell us about your baby</Big>
        <Button href="/questions/baby-birth">Add my baby</Button>
        <Rows><Row title="Your recovery" sub="Sleep, bleeding, pain and mood" href="/baby/recovery" /></Rows>
      </Screen>
    );
  }
  const vaccine = vaccineList(baby, today).find((v) => !v.given);
  const last = [...baby.growth].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const grown = babyMonths(baby.dob, today) >= LIMITS.babyTrackingEndsMonths;
  const weeks = babyWeeks(baby.dob, today);
  const moodOn = text(answers['mood-check'], 'date');
  const mood = (LIMITS.postpartumMoodWeeks as readonly number[]).includes(weeks) && !(moodOn && babyWeeks(baby.dob, moodOn) === weeks);
  const checkup = (LIMITS.checkupWeeks as readonly number[]).includes(weeks) && !text(answers['mum-checkup'], 'done') && text(answers['mum-checkup'], 'remind') <= today;
  return (
    <Screen tab="Home" under={<Moonglow />}>
      <Greeting />
      <BabyBubble image="v-stages-5" size={200} pic={150} />
      <View>
        <T v="result" center accessibilityRole="header">{`${baby.name} is\n${ageLabel(baby.dob, today)} old`}</T>
        <Lead center>{`${plural(babyWeeks(baby.dob, today), 'week')} since you gave birth`}</Lead>
      </View>
      {grown ? <Rows><Row title={`${baby.name} is 3`} sub="Choose what to follow next" href="/suggest/after-3" /></Rows>
        : vaccine && <Rows><Row title={vaccine.name} sub={vaccine.status === 'overdue' ? `Was due ${fmtDayMonth(vaccine.due)}` : `Due ${fmtFull(vaccine.due)}`} href="/baby/vaccines" /></Rows>}
      {(mood || checkup) && (
        <Rows>
          {mood && <Row title="How are you feeling?" sub="Mood check, 3 short questions" href="/baby/mood" />}
          {checkup && <Row title="Your six week check-up" sub="Good to book it now" href="/baby/checkup" />}
        </Rows>
      )}
      <Section title={`Log for ${baby.name}`}>
        <SideScroll>
          {([['sleep', 'Sleep'], ['feed', 'Feeding'], ['cry', 'Crying'], ['diaper', 'Diapers']] as const).map(([id, t]) => (
            <Press key={id} onPress={() => open(id)} style={{ height: 52, borderRadius: 26, paddingHorizontal: 22, justifyContent: 'center', backgroundColor: '#fff', boxShadow: shadow.hairline }}><T w={600}>{t}</T></Press>
          ))}
        </SideScroll>
      </Section>
      <Section title="More">
        <Rows>
          <Row title="Growth" sub={last ? `Last measured ${fmtDayMonth(last.date)}` : 'Add a first measurement'} href="/baby/growth" />
          <Row title="Your recovery" sub="Sleep, bleeding, pain and mood" href="/baby/recovery" />
          <Row title="Find your diaper size" sub="Opens lumi9.com" onPress={() => open('diaper-size')} />
          <Row title="Add another baby" href="/baby/profiles" />
        </Rows>
      </Section>
    </Screen>
  );
}

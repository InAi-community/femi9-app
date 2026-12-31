import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { TIPS } from '@/data/content';
import { weekSize } from '@/data/pregnancy';
import { fmtDayMonth } from '@/lib/dates';
import { usePregnancy } from '@/state/selectors';
import { useApp, useToday } from '@/state/store';
import { Banner, Button, Card, Fine, type ImageName, Lead, Pic, Row, Rows, Screen, Section, Stat, T, useSheet, WeekArc } from '@/ui';
import { nextVisits } from '../visits';
import { BabyBubble, Big, Greeting, TipCard } from './shared';

/** D14. Weeks scroll the way days do. Never shows, asks or predicts the baby's sex. */
export function PregnancyHome() {
  const p = usePregnancy();
  const today = useToday();
  const { width } = useWindowDimensions();
  const asked = useApp((s) => s.movement.some((m) => m.date === today));
  const { open } = useSheet();
  const [picked, setPicked] = useState<number | null>(null);
  const under = <>
    <Pic name="belly-fade" fit="cover" style={{ position: 'absolute', left: -0.16 * width, top: 0, width: width * 1.436, height: width * 1.077 }} />
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 260, backgroundImage: 'linear-gradient(180deg, rgba(240,230,251,0.92), rgba(240,230,251,0.8) 70%, rgba(240,230,251,0))' }} />
  </>;
  if (!p) {
    return (
      <Screen tab="Home" under={under}>
        <Greeting />
        <View style={{ marginTop: 26 }}><Big line="Your doctor’s date or your last period both work.">Add your due date</Big></View>
        <Button href="/questions/preg-date">Add my due date</Button>
      </Screen>
    );
  }
  const week = picked ?? p.week;
  const size = weekSize(week);
  const visit = nextVisits(today)[0];
  return (
    <Screen tab="Home" under={under}>
      <Greeting />
      <WeekArc week={p.week} selected={week} onSelect={(w) => setPicked(w === p.week ? null : w)} />
      <BabyBubble image="baby-22" alt="Illustration of a curled up sleeping baby" size={228} pic={212} />
      <View style={{ marginTop: -8 }}>
        <Fine center>Illustration only</Fine>
        <T v="result" center accessibilityRole="header" style={{ marginTop: 8 }}>{week === p.week ? p.label : `Week ${week}`}</T>
        <Lead center style={{ marginTop: 6 }}>{`${p.months}. Due around ${fmtDayMonth(p.due)}`}</Lead>
      </View>
      {p.askMovement && !asked && <Banner icon="kick" action="Answer" onAction={() => open('movement')}>Has your baby moved as usual today?</Banner>}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {size.image && <Pic name={size.image as ImageName} style={{ width: 92, height: 92, marginVertical: -8, marginLeft: -10 }} />}
          <T w={700} style={{ fontSize: 19, lineHeight: 25, flex: 1 }}>{`About the size of ${size.like}`}</T>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 20 }}>
          <Stat value={size.cm}>cm long, about</Stat><Stat value={size.grams.toLocaleString('en-IN')}>grams, about</Stat>
          <Stat value={Math.max(0, p.daysToGo)}>days to go</Stat>
        </View>
      </Card>
      <TipCard tip={TIPS.pregnancy} sub={`Folate and iron for week ${p.week}`} />
      {visit && <Rows><Row title={`Next ${visit.name.toLowerCase()}`} sub={visit.when} big value={visit.short} /></Rows>}
      <Section title="Tools">
        <Rows>
          <Row icon="kick" title="Kick counter" href="/pregnancy/kicks" />
          <Row icon="timer" title="Contraction timer" href="/pregnancy/contractions" />
          <Row icon="scan" title="Add scan" href="/pregnancy/scan" />
          <Row icon="heart" title="My baby is born" href="/pregnancy/born" />
        </Rows>
      </Section>
    </Screen>
  );
}

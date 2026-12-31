import { useState } from 'react';
import { View } from 'react-native';
import { TESTS } from '@/data/pregnancy';
import { LIMITS, PHONE } from '@/data/limits';
import { ageLabel, lastGrowth } from '@/lib/baby';
import { addDays, fmtDayMonth, fmtDurationShort, fmtMoment, fmtShort, fmtTime, plural } from '@/lib/dates';
import { isHighBP } from '@/lib/pregnancy';
import { lastSeven, topSymptoms, useBaby, usePregnancy } from '@/state/selectors';
import { useApp, useToday } from '@/state/store';
import { Button, Lead, Note, Row, Rows, Screen, Section, Segments, Sheet, TabTitle, useSheet, WeekDots } from '@/ui';
import { nextVisits } from '../visits';
import { milestonesFor, vaccineGroups } from './baby-lists';
import { useStageCheck } from './stage-check';

/** The Track tab for the three stages without a cycle calendar. app/(tabs)/track.tsx opens it. */
export function StageTrack({ stage }: { stage: 'pregnancy' | 'motherhood' | 'menopause' }) {
  return stage === 'pregnancy' ? <PregnancyTrack /> : stage === 'motherhood' ? <BabyTrack /> : <MenopauseTrack />;
}

/** The line right under the word Track. */
const Under = ({ children }: { children: string }) => <Lead style={{ marginTop: -24 }}>{children}</Lead>;

/** D15 and D17: the Track tab in Pregnancy Care. */
function PregnancyTrack() {
  const p = usePregnancy();
  const today = useToday();
  const vitals = useApp((s) => s.vitals);
  const { name } = useSheet();
  const weight = vitals.findLast((v) => v.weight);
  const bp = vitals.findLast((v) => v.upper && v.lower);
  const feel = vitals.filter((v) => v.at.startsWith(today)).flatMap((v) => v.symptoms);
  const visits = nextVisits(today);
  const start = p && addDays(p.due, -LIMITS.pregnancyDays);
  const tests = start ? TESTS.filter((t) => p.week <= t.toWeek) : [];
  return (
    <>
      <Screen tab="Track">
        <TabTitle>Track</TabTitle>
        {p && <Under>{`Week ${p.week}, day ${p.day}`}</Under>}
        <Rows>
          {!p && <Row title="Add your due date" sub="Then we can show your week" href="/questions/preg-date" />}
          <Row title="Weight" sub={weight && `Last: ${fmtDayMonth(weight.at.slice(0, 10))}`} big={!!weight} value={weight ? `${weight.weight} kg` : 'Add'} href="/pregnancy/log" />
          <Row title="Blood pressure" sub={bp && `Last: ${fmtDayMonth(bp.at.slice(0, 10))}`} big={!!bp} value={bp ? `${bp.upper}/${bp.lower}` : 'Add'} href="/pregnancy/log" />
          <Row title="Symptoms" sub={feel.length ? [...new Set(feel)].join(', ') : undefined} value={feel.length ? 'Today' : 'Add'} href="/pregnancy/log" />
        </Rows>
        {visits.length + tests.length > 0 && <Section title="Coming up">
          <Rows>
            {visits.map((v) => <Row key={v.date} title={v.name} sub={v.when} value={v.short} />)}
            {tests.map((t) => <Row key={t.name} title={t.name} sub={`Between week ${t.fromWeek} and ${t.toWeek}`} value={p!.week >= t.fromWeek ? 'Now' : `From ${fmtShort(addDays(start!, t.fromWeek * 7))}`} />)}
          </Rows>
        </Section>}
        <Rows><Row icon="heart" title="When to see a doctor" sub="Signs worth checking" href="/pregnancy/doctor" /></Rows>
      </Screen>
      {name === 'high-bp' && bp && isHighBP(bp.upper, bp.lower) && <HighBPSheet reading={`${bp.upper}/${bp.lower}`} at={bp.at} />}
    </>
  );
}
/** TODO(client): save her doctor's number, so the button calls them. Until then it opens the phone's dialler. */
function HighBPSheet({ reading, at }: { reading: string; at: string }) {
  const { leave } = useSheet();
  const today = useToday();
  const when = fmtMoment(at, today).replace(', ', ' ').replace(/^(Today|Yesterday)/, (x) => x.toLowerCase());
  return (
    <Sheet title="This reading is high" sub="Please call your doctor today." actions={<><Button icon="phone" href="tel:">Call my doctor</Button><Button kind="text" onPress={() => leave('/pregnancy/log')}>Measure again</Button></>}>
      <Note title={`${reading}, ${when}`}>Rest for a few minutes and measure again. If it is still high, or you have a headache, blurred vision or swelling, go to the hospital.</Note>
    </Sheet>
  );
}

/** D28: the Track tab in Motherhood and Baby. */
function BabyTrack() {
  const baby = useBaby();
  const today = useToday();
  const { babyLogs, logs } = useApp();
  const { open } = useSheet();
  const [who, setWho] = useState(baby?.name ?? 'You');
  const mine = babyLogs.filter((l) => l.babyId === baby?.id && l.date === today);
  const of = (kind: string) => mine.filter((l) => l.kind === kind).sort((a, b) => a.time.localeCompare(b.time));
  const [sleep, feeds, diapers, cries] = ['sleep', 'feed', 'diaper', 'cry'].map(of);
  const log = logs[today];
  const v = baby && vaccineGroups(baby, today);
  const next = v && [...v.late, ...v.soon, ...v.later][0];
  const grown = baby && lastGrowth(baby);
  const steps = baby ? milestonesFor(baby, today) : [];
  return (
    <Screen tab="Track">
      <TabTitle>Track</TabTitle>
      {baby && <Segments options={[baby.name, 'You']} value={who === 'You' ? 'You' : baby.name} onChange={setWho} />}
      {baby && who !== 'You' ? <>
        <Section title="Today">
          <Rows>
            <Row title="Sleep" sub={sleep.length ? plural(sleep.length, 'nap') : undefined} value={sleep.length ? fmtDurationShort(sleep.reduce((n, l) => n + (l.minutes ?? 0), 0)) : 'Add'} onPress={() => open('sleep')} />
            <Row title="Feeding" sub={feeds.length ? `Last at ${fmtTime(feeds.at(-1)!.time)}` : undefined} value={feeds.length ? plural(feeds.length, 'feed') : 'Add'} onPress={() => open('feed')} />
            <Row title="Diapers" value={diapers.length ? String(diapers.length) : 'Add'} onPress={() => open('diaper')} />
            {!!cries.length && <Row title="Crying" sub={cries.at(-1)!.type} value={plural(cries.length, 'time')} onPress={() => open('cry')} />}
          </Rows>
        </Section>
        <Section title="Growing up">
          <Rows>
            <Row title="Growth" sub={grown ? `Last measured ${fmtDayMonth(grown.date)}` : 'Add a first measurement'} href="/baby/growth" />
            <Row title="Vaccines" sub={!next ? 'All done' : next.status === 'overdue' ? `One was due ${fmtDayMonth(next.due)}` : `Next on ${fmtDayMonth(next.due)}`} href="/baby/vaccines" />
            <Row title="Milestones" sub={`${steps.filter((x) => baby.milestones.includes(x)).length} of ${steps.length} for ${ageLabel(baby.dob, today)}`} href="/baby/milestones" />
          </Rows>
        </Section>
      </> : <>
        {!baby && <Rows><Row title="Add my baby" sub="A name and a birth date are enough" href="/questions/baby-birth" /></Rows>}
        <Section title="Today">
          <Rows>
            {([['Mood', log?.mood], ['Sleep last night', log?.sleep], ['Bleeding', log?.bleeding ?? (log?.sleep || log?.pain ? 'None' : undefined)], ['Pain', log?.pain]] as const).map(([t, x]) => <Row key={t} title={t} value={x ?? 'Add'} href="/baby/recovery" />)}
          </Rows>
        </Section>
        <Rows>
          <Row icon="heart" title="Mood check" sub="3 short questions" href="/baby/mood" />
          <Row icon="phone" title={PHONE.helplineName} sub="Free, day and night" value={PHONE.helpline} href={`tel:${PHONE.helpline}`} />
        </Rows>
      </>}
    </Screen>
  );
}

/** D48: the Track tab in Menopause Care. */
function MenopauseTrack() {
  const s = useApp();
  const today = useToday();
  const { open } = useSheet();
  const check = useStageCheck();
  const days = lastSeven(s, today);
  const month = `${today.slice(0, 8)}01`;
  const top = topSymptoms(s.logs, month).slice(0, 5);
  const bled = Object.entries(s.logs).filter(([d, l]) => d >= month && l.bleeding).sort(([a], [b]) => a.localeCompare(b));
  const last = bled.at(-1);
  return (
    <Screen tab="Track">
      <TabTitle>Track</TabTitle>
      <Under>{`You checked in ${days.filter(Boolean).length} of the last 7 days`}</Under>
      <View style={{ marginTop: -12 }}><WeekDots days={days} /></View>
      <Section title="This month">
        <Rows>
          {top.length ? top.map(([x, n]) => <Row key={x} title={x} value={plural(n, 'day')} />) : <Row title="Nothing logged yet" sub="Check in from Home" href="/home" />}
          <Row title="Bleeding" sub={last ? `${last[1].bleeding}, ${fmtDayMonth(last[0])}` : undefined} value={last ? plural(bled.length, 'day') : 'Add'} onPress={() => open('bleeding')} />
        </Rows>
      </Section>
      <Rows>
        <Row icon="moon" title="Check my stage" sub={`Last result: ${check.title.toLowerCase()}`} href="/menopause/result" />
        <Row icon="timer" title="Sleep wind-down" sub="5 minutes of slow breathing" href="/menopause/wind-down" />
      </Rows>
    </Screen>
  );
}

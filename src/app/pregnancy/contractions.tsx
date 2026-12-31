import { BigButton, RoundHead } from '@/components/stages/parts';
import { fmtDurationShort, fmtTime, fmtTimer, plural } from '@/lib/dates';
import { get, now, stamp, update, useApp, useNow } from '@/state/store';
import { Note, Row, Rows, Screen, Section, TopBar } from '@/ui';

const ms = (at: string) => new Date(at).getTime();
const DAY = 86_400_000;

/** D23 and D24. Start and Stop are the same circle, so she never has to look for it. */
export default function Contractions() {
  const { contractionRun: run, contractions } = useApp();
  const t = useNow(run ? 1000 : 30_000);
  const seconds = run ? Math.max(0, Math.floor((t.getTime() - ms(run)) / 1000)) : 0;
  const tap = () => {
    const s = get();
    if (!s.contractionRun) return update({ contractionRun: stamp() });
    const at = s.contractionRun;
    update({ contractionRun: null, contractions: [...s.contractions, { at, seconds: Math.max(1, Math.round((now().getTime() - ms(at)) / 1000)) }] });
  };
  // The last 24 hours, not "today": labour doesn't stop at midnight.
  const list = contractions.filter((c) => t.getTime() - ms(c.at) < DAY).sort((a, b) => b.at.localeCompare(a.at));
  const sameDay = list.every((c) => c.at.slice(0, 10) === stamp(t).slice(0, 10));
  return (
    <Screen look="bg">
      <TopBar back="/home" />
      <RoundHead title={run ? 'Tap when it ends' : 'Tap when it begins'}>{run ? 'Breathe slowly. The timer is running.' : 'Tap again when it ends. We work out the gap.'}</RoundHead>
      {run ? <BigButton small value={fmtTimer(seconds)} label="Stop" onPress={tap} /> : <BigButton label="Start" onPress={tap} />}
      {!!list.length && (
        <Section title={sameDay ? 'Earlier today' : 'Last 24 hours'}>
          <Rows>{list.map((c, i) => (
            <Row key={c.at} title={plural(c.seconds, 'second')} sub={`Started ${fmtTime(c.at.slice(11, 16))}`}
              value={list[i + 1] ? `${fmtDurationShort(Math.round((ms(c.at.slice(0, 16)) - ms(list[i + 1].at.slice(0, 16))) / 60_000))} gap` : 'First'} />
          ))}</Rows>
        </Section>
      )}
      <Note title="Call your doctor or hospital now">if you are under 37 weeks, your water breaks, or you are bleeding or worried.</Note>
    </Screen>
  );
}

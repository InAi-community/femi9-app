import { milestonesFor } from '@/components/stages/baby-lists';
import { NoBaby } from '@/components/stages/no-baby';
import { ageLabel } from '@/lib/baby';
import { updateBaby } from '@/state/actions';
import { useBaby } from '@/state/selectors';
import { useToday } from '@/state/store';
import { CheckRow, Fine, Rows, Screen, Title, TopBar } from '@/ui';

/** D38. Never "late" or "behind". */
export default function Milestones() {
  const baby = useBaby();
  const today = useToday();
  if (!baby) return <NoBaby />;
  const flip = (x: string, on: boolean) => updateBaby(baby.id, (b) => ({ milestones: on ? [...b.milestones, x] : b.milestones.filter((m) => m !== x) }));
  return (
    <Screen tab="Home">
      <TopBar back={true} />
      <Title sub={`Around ${ageLabel(baby.dob, today)}. Babies get there in their own time.`}>Milestones</Title>
      <Rows>{milestonesFor(baby, today).map((x) => <CheckRow key={x} on={baby.milestones.includes(x)} onChange={(on) => flip(x, on)}>{x}</CheckRow>)}</Rows>
      <Fine>Worried about something? Ask at your next vaccine visit.</Fine>
    </Screen>
  );
}

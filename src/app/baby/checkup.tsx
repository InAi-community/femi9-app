import { MomentPage } from '@/components/stages/parts';
import { addDays } from '@/lib/dates';
import { saveAnswer } from '@/state/actions';
import { useToday } from '@/state/store';
import { Button, goUp, showToast } from '@/ui';

/** D43. TODO(backend): a reminder opens this page six weeks after birth, and again on the date saved here. */
export default function Checkup() {
  const today = useToday();
  const done = (answer: Record<string, string>, text: string) => { saveAnswer('mum-checkup', answer); goUp('/home'); showToast(text); };
  return <MomentPage pic="v-stages-5" back="/home" title="Your own check-up is due" text="Six weeks after birth, a doctor checks how you are healing. This one is for you, not the baby."
    foot={<><Button onPress={() => done({ remind: addDays(today, 1) }, 'We’ll remind you tomorrow')}>Remind me tomorrow</Button><Button kind="text" onPress={() => done({ done: today }, 'Marked as done')}>It’s done</Button></>} />;
}

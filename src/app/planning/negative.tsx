import { MomentPage } from '@/components/stages/parts';
import { Button, goUp } from '@/ui';

/** D13 */
export default function Negative() {
  return <MomentPage pic="v-moon" back="/home" title="Not this time" text="If your period still hasn’t come in a week, test again or talk to your doctor." foot={<Button onPress={() => goUp('/home')}>Back to Home</Button>} />;
}

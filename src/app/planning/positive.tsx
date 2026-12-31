import { moveTo } from '@/components/stages/moves';
import { MomentPage } from '@/components/stages/parts';
import { Button, goUp } from '@/ui';

/** D12. Calm words on purpose: not everyone feels the same about this news. */
export default function Positive() {
  return <MomentPage pic="v-stages-4" back="/home" title="That’s a positive test" text="A doctor can confirm it and check that all is well. Shall we move you to Pregnancy Care?"
    foot={<><Button onPress={() => moveTo('pregnancy')}>Move to Pregnancy Care</Button><Button kind="text" onPress={() => goUp('/home')}>Not yet</Button></>} />;
}

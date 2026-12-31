import { Button } from '@/ui';
import { MomentPage } from './parts';

/** Any baby page opened before a baby is added. */
export const NoBaby = () => <MomentPage pic="v-stages-5" back="/home" title="Tell us about your baby" text="A name and a birth date are enough to start." foot={<Button href="/questions/baby-birth">Add my baby</Button>} />;

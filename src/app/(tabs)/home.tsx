import { BabyHome } from '@/components/home/baby-home';
import { MenopauseHome } from '@/components/home/menopause-home';
import { PlanningHome } from '@/components/home/planning-home';
import { PregnancyHome } from '@/components/home/pregnancy-home';
import { TeenHome } from '@/components/home/teen-home';
import { WellnessHome } from '@/components/home/wellness-home';
import { useApp } from '@/state/store';

/** Home changes with her stage. The other tabs work the same for everyone. */
export default function Home() {
  const stage = useApp((s) => s.stage);
  switch (stage) {
    case 'teen': return <TeenHome />;
    case 'planning': return <PlanningHome />;
    case 'pregnancy': return <PregnancyHome />;
    case 'motherhood': return <BabyHome />;
    case 'menopause': return <MenopauseHome />;
    default: return <WellnessHome />;
  }
}

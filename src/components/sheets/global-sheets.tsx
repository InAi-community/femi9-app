import { useApp } from '@/state/store';
import { useSheet } from '@/ui';
import { LogSheet, LogTipSheet, PeriodEndSheet, PeriodStartSheet, PregnancyTestSheet, LeavingSheet } from './cycle-sheets';
import { BabySheet, BleedingSheet, MenoMoreSheet, MovementSheet, OvulationTestSheet, TeenLogSheet } from './stage-sheets';

/** Sheets that open over any page: /home?sheet=log, /track?sheet=log and so on. */
export function GlobalSheets() {
  const { name } = useSheet();
  const teen = useApp((s) => s.stage === 'teen');
  switch (name) {
    case 'log': case 'symptoms': return teen ? <TeenLogSheet /> : <LogSheet view={name} />;
    case 'log-tip': return <LogTipSheet />;
    case 'period-start': return <PeriodStartSheet />;
    case 'period-end': return <PeriodEndSheet />;
  }
  // Under 18s stop here, even by link: nothing about pregnancy, fertile days, babies, menopause or the shop.
  if (teen) return null;
  switch (name) {
    case 'pregnancy-test': return <PregnancyTestSheet />;
    case 'leaving': case 'diaper-size': return <LeavingSheet to={name} />;
    case 'ovulation-test': return <OvulationTestSheet />;
    case 'movement': return <MovementSheet />;
    case 'sleep': case 'feed': case 'diaper': case 'cry': return <BabySheet key={name} kind={name} />;
    case 'meno-more': return <MenoMoreSheet />;
    case 'bleeding': return <BleedingSheet />;
    default: return null;
  }
}

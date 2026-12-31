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
    case 'pregnancy-test': return teen ? null : <PregnancyTestSheet />;
    case 'leaving': case 'diaper-size': return teen ? null : <LeavingSheet to={name} />;
    case 'ovulation-test': return teen ? null : <OvulationTestSheet />;
    case 'movement': return <MovementSheet />;
    case 'sleep': case 'feed': case 'diaper': case 'cry': return <BabySheet key={name} kind={name} />;
    case 'meno-more': return <MenoMoreSheet />;
    case 'bleeding': return <BleedingSheet />;
    default: return null;
  }
}

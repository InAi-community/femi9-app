export interface StageCheckInput {
  age: number;
  lastPeriod?: string;
  changes?: string[];
  flashes?: string;
  hormones?: string;
  surgery?: string;
}
export interface StageCheck {
  result: 'close' | 'reached' | 'unclear';
  title: string;
  lead?: string;
  why: string[];
}

/** TODO(medical): Femi9's team supplies the final rules. These follow the PRD's three results. */
export function checkStage(a: StageCheckInput): StageCheck {
  const unclear = (lead: string): StageCheck => ({ result: 'unclear', title: 'Not clear yet', lead, why: [] });
  if (a.hormones === 'Yes') return unclear('You take hormones, which can hide the usual signs. A doctor can tell you more.');
  if (a.surgery === 'Womb only' || a.surgery === 'Ovaries, or both')
    return unclear('After this surgery the usual signs can change. A doctor can tell you more.');

  const older = a.age >= 45 ? ['You are 45 or older'] : [];
  if (a.lastPeriod === 'More than a year ago')
    return a.age >= 40
      ? { result: 'reached', title: 'Likely reached menopause', why: ['12 months without a period', ...older] }
      : unclear('Your periods stopped earlier than usual. A doctor can tell you more.');

  const changed = !!a.changes?.some((c) => c !== 'No change');
  const missed = a.lastPeriod === '3 to 12 months ago';
  const flashes = a.flashes === 'Often' || a.flashes === 'Sometimes';
  if (a.age >= 40 && (changed || missed || flashes))
    return {
      result: 'close', title: 'Likely close to menopause', lead: 'Doctors call this perimenopause.',
      why: [
        ...older,
        ...(changed ? ['Your periods have changed lately'] : []),
        ...(missed ? ['Your last period was over 3 months ago'] : []),
        ...(flashes ? ['Hot flashes started recently'] : []),
      ],
    };
  return unclear('Your answers don’t point one way yet. Check again if something changes.');
}

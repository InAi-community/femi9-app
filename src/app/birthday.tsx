import { router } from 'expo-router';
import { useState } from 'react';
import { Button, ErrorLine, Screen, Title, TopBar, Wheel } from '@/ui';
import { daysInMonth, makeISO, MONTHS, parts } from '@/lib/dates';
import { dobError, isTeen } from '@/lib/validate';
import { setProfile } from '@/state/actions';
import { useApp, useToday } from '@/state/store';

/** Her birth date decides everything after it: 18 or over signs in, 11 to 17 needs a parent. */
export default function Birthday() {
  const today = useToday();
  const saved = useApp((s) => s.profile.dob);
  const [dob, setDob] = useState(saved ?? makeISO(parts(today).y - 25, 6, 15));
  const { y, m, d } = parts(dob);
  const error = dobError(dob, today);
  const firstYear = parts(today).y - 80;
  const years = Array.from({ length: 81 }, (_, i) => String(firstYear + i));
  const set = (yy: number, mm: number, dd: number) => setDob(makeISO(yy, mm, Math.min(dd, daysInMonth(yy, mm))));
  const go = () => {
    if (error) return;
    setProfile({ dob });
    router.push(isTeen(dob, today) ? '/teen/number' : '/sign-in');
  };
  return (
    <Screen foot={<Button off={!!error} onPress={go}>Continue</Button>}>
      <TopBar back="/language" />
      <Title sub="This decides how you sign in, and which stages we show you.">When were you born?</Title>
      <Wheel columns={[
        { label: 'Day', items: Array.from({ length: daysInMonth(y, m) }, (_, i) => String(i + 1)), index: d - 1, onChange: (i) => set(y, m, i + 1) },
        { label: 'Month', flex: 1.3, items: MONTHS.map((x, i) => (i + 1 === m || x.length < 4 ? x : x.slice(0, 3))), index: m - 1, onChange: (i) => set(y, i + 1, d) },
        { label: 'Year', flex: 1.2, items: years, index: y - firstYear, onChange: (i) => set(firstYear + i, m, d) },
      ]} />
      {error && <ErrorLine>{error}</ErrorLine>}
    </Screen>
  );
}

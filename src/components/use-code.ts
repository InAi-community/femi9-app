import { useEffect, useState } from 'react';
import { LIMITS } from '@/data/limits';
import { plural } from '@/lib/dates';
import { auth } from '@/services/auth';
import { useFrameUi } from '@/ui';

/** Everything about a 6 digit code: typing, checking, tries left, expiry, and the wait before a new one. */
export function useCode(phone: string, onOk: () => void, onLocked: () => void) {
  const ui = useFrameUi();
  const [code, setCode] = useState(ui('code', ''));
  const [error, setError] = useState<string | null>(ui('codeError', null));
  const [expired, setExpired] = useState(ui('expired', false));
  const [wait, setWait] = useState<number>(ui('codeError', null) ? 0 : LIMITS.otp.resendSeconds);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  return {
    code, error, expired, wait, busy,
    type: (v: string) => { setCode(v); setError(null); },
    async verify() {
      if (code.length < LIMITS.otp.length) return setError(`The code has ${LIMITS.otp.length} digits.`);
      setBusy(true);
      try {
        const r = await auth.verifyCode(phone, code);
        setBusy(false);
        if (r.ok) return onOk();
        if (r.reason === 'locked') return onLocked();
        setExpired(r.reason === 'expired');
        setError(r.reason === 'expired' ? `This code has expired. Codes last ${LIMITS.otp.expiresMinutes} minutes.`
          : `That code doesn’t match. You have ${plural(r.triesLeft, 'try', 'tries')} left.`);
      } catch { setError('You’re offline. Connect and try again.'); setBusy(false); }
    },
    async resend() {
      setCode(''); setError(null); setExpired(false); setWait(LIMITS.otp.resendSeconds);
      try { await auth.sendCode(phone); } catch { setError('You’re offline. Connect and try again.'); }
    },
  };
}

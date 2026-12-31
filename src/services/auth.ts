import { LIMITS } from '@/data/limits';
import { pretend } from './mock';

export type CodeResult = { ok: true } | { ok: false; reason: 'wrong' | 'expired' | 'locked'; triesLeft: number };

/** The account name the Google mock hands back. */
export const MOCK_GOOGLE = { name: 'Priya R', email: 'priya@example.com' };

const tries: Record<string, number> = {};

export const auth = {
  /**
   * TODO(backend): real Google and Apple sign-in (Apple on iPhone only). Return whether the account
   * is new: new users go on to consent, returning users straight to Home with their data synced.
   */
  signIn: (provider: 'google' | 'apple') => pretend({ ok: true as const, provider, isNew: true }),

  /** TODO(backend): send an SMS code (needs DLT registration in India). */
  sendCode: (phone: string) => pretend({ ok: true as const, to: phone }),

  /**
   * TODO(backend): check the code on the server, and count tries there too.
   * Mock rules: any 6 digits work, except 000000 (wrong) and 999999 (expired).
   */
  async verifyCode(phone: string, code: string): Promise<CodeResult> {
    await pretend(null);
    if (code === '999999') return { ok: false, reason: 'expired', triesLeft: 0 };
    if (code !== '000000') { tries[phone] = 0; return { ok: true }; }
    tries[phone] = (tries[phone] ?? 0) + 1;
    const triesLeft = LIMITS.otp.tries - tries[phone];
    return { ok: false, reason: triesLeft > 0 ? 'wrong' : 'locked', triesLeft };
  },

  /** TODO(backend): end the session. */
  signOut: () => pretend(null, 100),
};

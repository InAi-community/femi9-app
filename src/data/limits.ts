/**
 * Every medical or legal number in one place, so Femi9's doctor and legal advisor can check
 * one file. All of them are starting values from the mockups and PRD.
 * TODO(medical): confirm each value before launch.
 */
export const LIMITS = {
  age: { youngest: 11, adult: 18 },
  cycle: { min: 15, max: 60, usualMin: 21, usualMax: 35, default: 28 },
  period: { min: 1, max: 14, default: 5 },
  /** Cycles needed before averages, phases and ovulation show. */
  cyclesForInsights: 3,
  /** A cycle is "steady" when longest minus shortest is no more than this. */
  steadySpread: 7,
  /** Ovulation is estimated this many days before the next period (PRD). */
  lutealDays: 14,
  /** 7 day fertile window: 5 days before ovulation to 1 day after. */
  fertileBefore: 5,
  fertileAfter: 1,
  /** Days late before a pregnancy test is suggested. Never shown to teens. */
  lateDays: 7,
  /** Teens always see a range: this many days either side of the estimate. */
  teenRange: { before: 2, after: 1 },
  pregnancyDays: 280,
  movementCheckFromWeek: 28,
  bloodPressureHigh: { upper: 140, lower: 90 },
  weightKg: { min: 25, max: 250 },
  babyWeightKg: { min: 0.5, max: 25 },
  correctedAgeUntilMonths: 24,
  babyTrackingEndsMonths: 36,
  postpartumMoodWeeks: [2, 6],
  /** The mother's six week check-up shows on Home in these weeks after the birth. */
  checkupWeeks: [5, 6],
  /** From this age, this many missed periods in a row suggest Menopause Care. */
  menopauseHint: { age: 40, missed: 2 },
  comment: { max: 500, followUps: 2 },
  askPerDay: 10,
  otp: { length: 6, tries: 3, resendSeconds: 24, expiresMinutes: 10, lockMinutes: 15 },
  pinTries: 5,
  toastMs: 4000,
  slowMs: 8000,
} as const;

/** TODO(medical, legal): sample numbers. Femi9 confirms before launch. */
export const PHONE = { emergency: '112', helpline: '14416', helplineName: 'Tele-MANAS' } as const;

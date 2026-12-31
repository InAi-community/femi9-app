/**
 * Moonlight design tokens, from the board's style guide (page 7).
 * The colours are LOCKED: bright on purpose, never dulled. docs/moonlight.css holds the drawn measurements.
 */
export const color = {
  /** violet: buttons, ticks, switches. violetDeep: links, pressed buttons. sun: marks today, nothing else. */
  violet: '#6A48B8', violetDeep: '#56359F', violetSoft: '#CDBCF1', sun: '#FDB817',
  /** ink: text. ink2: off-button text, tab labels. ink3: hints and small text. */
  ink: '#2B174B', ink2: '#62547A', ink3: '#54466C', placeholder: '#6E6187',
  /** sky is also the hairline colour. */
  skyTop: '#CFBDF6', sky: '#DCCEFA', haze: '#EBE0FC', mist: '#F9F6FE',
  tint: '#E9DFFC', off: '#E4D8FA', fieldLine: '#A48FD6', switchOff: '#B9A8DC',
  /** Cycle colours never work alone: add a shape or a word. fertile always has an amber edge. */
  period: '#C8372D', periodSoft: '#FCE3DD', afterPeriod: '#2F8F6B', fertile: '#FFF1C9', amber: '#C77700', beforePeriod: '#3F6FC4',
  alert: '#A3241B', alertDeep: '#84190F',
  white: '#fff', clear: 'transparent',
} as const;

/** [size, line, weight, letter spacing in em]. Tamil and Hindi get 4 px more line height (see T). */
export const type = {
  numberHuge: [112, 112, 300, -0.03], // question steppers
  numberRing: [88, 78, 300, -0.03], // day in the cycle ring
  hero: [44, 48, 300, -0.03], // one big line on a home screen
  result: [38, 44, 300, -0.02], // week, baby's age, stage result
  pageTitle: [32, 37, 500, -0.02],
  sheetTitle: [28, 33, 500, -0.02],
  greeting: [25, 30, 600, -0.015],
  sectionTitle: [18, 24, 600, -0.01], // also the main button
  rowTitle: [17, 23, 600, 0],
  body: [16, 23, 500, 0], // articles use 17 / 26
  small: [15, 21, 500, 0],
  tabLabel: [13, 16, 500, 0], // nothing is smaller
} as const satisfies Record<string, readonly [number, number, 300 | 400 | 500 | 600 | 700, number]>;

export const space = { edge: 24, section: 32, home: 14, card: 22, tap: 44, mainButtonFromBottom: 128 } as const;
export const radius = { button: 28, card: 28, sheet: 36, choice: 24, field: 20 } as const;
export const motion = { press: 120, page: 300, tab: 150, sheetIn: 300, sheetOut: 250, choice: 150, ring: 800, loading: 1400, shake: 350, toastIn: 200, toastStay: 4000, rise: 450, float: 7000 } as const;
/** Day row geometry. */
export const dayRow = { pitch: 64, radius: 640 } as const;

/** Paint that is more than one colour: use as `backgroundImage`. */
export const paint = {
  page: 'linear-gradient(180deg, #CFBDF6 0%, #DCCEFA 24%, #EBE0FC 52%, #F9F6FE 100%)',
  calm: 'linear-gradient(180deg, #E4D8FB 0%, #F3ECFD 40%, #FBF9FF 68%)',
  welcome: 'linear-gradient(180deg, #C7B4F3 0%, #DCCEFA 45%, #F3ECFD 62%, #F9F6FE 100%)',
  primary: 'linear-gradient(180deg, #7552C4, #6242AE)',
  primaryPressed: 'linear-gradient(180deg, #6242AE, #56359F)',
  glass: 'linear-gradient(150deg, rgba(255,255,255,0.72), rgba(255,255,255,0.52))',
  sheet: 'linear-gradient(180deg, #FCFAFF, #F6F1FD)',
  lockScreen: 'linear-gradient(165deg, #4C3A8C, #5F4BA6 50%, #7660BC)',
  lens: 'radial-gradient(circle at 32% 22%, rgba(255,255,255,0.98), rgba(255,255,255,0.5) 46%, rgba(214,196,250,0.55) 100%)',
  baby: 'radial-gradient(circle at 34% 22%, rgba(255,255,255,0.95), rgba(255,255,255,0.35) 40%, rgba(220,206,250,0.5) 100%)',
  orb: 'radial-gradient(circle at 34% 24%, #fff, rgba(238,228,255,0.9) 34%, rgba(188,164,241,0.85) 72%, rgba(150,120,222,0.85))',
  veil: 'radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.7) 42%, rgba(255,255,255,0) 72%)',
  bigButton: 'radial-gradient(circle at 34% 24%, #9477DA, #6A48B8 60%, #56359F)',
} as const;

/** Use as `boxShadow`. */
export const shadow = {
  glass: '0px 14px 34px -14px rgba(74,44,140,0.28), inset 0px 1px 0px #fff',
  primary: '0px 16px 28px -12px rgba(82,50,160,0.6), inset 0px 1px 0px rgba(255,255,255,0.35)',
  primaryPressed: '0px 6px 12px -8px rgba(82,50,160,0.6)',
  second: '0px 0px 0px 1px #DCCEFA, 0px 8px 18px -12px rgba(74,44,140,0.4)',
  hairline: '0px 0px 0px 1px #DCCEFA',
  field: '0px 0px 0px 1px #A48FD6',
  focus: '0px 0px 0px 2px #6A48B8',
  error: '0px 0px 0px 2px #A3241B',
  sheet: '0px -20px 60px rgba(66,38,130,0.3)',
} as const;

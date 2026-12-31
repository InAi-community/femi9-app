import type { ISODate } from '@/lib/dates';

export type StageId = 'teen' | 'wellness' | 'planning' | 'pregnancy' | 'motherhood' | 'menopause';
export type Lang = 'en' | 'ta' | 'hi';
export type Flow = 'None' | 'Spotting' | 'Light' | 'Medium' | 'Heavy';
export type Mood = 'Great' | 'Good' | 'Okay' | 'Low' | 'Awful';
export type ChartSex = 'girl' | 'boy';
export type GrowthMeasure = 'weight' | 'length' | 'head';
/** null means she used the link under Next ("I'm not sure", "Prefer not to say"). */
export type Answer = string | string[] | number | Record<string, string> | null;

export interface Period { start: ISODate; end?: ISODate; hidden?: boolean }

export interface DayLog {
  flow?: Flow;
  symptoms?: string[];
  mood?: Mood;
  note?: string;
  /** Menopause check-in */
  affect?: string;
  bleeding?: string;
  /** Mother's recovery */
  sleep?: string;
  pain?: string;
}

export interface Baby {
  id: string;
  name: string;
  dob: ISODate;
  /** Only used to pick the WHO growth chart. */
  chart: ChartSex;
  weeksEarly?: number;
  growth: { date: ISODate; weight?: number; length?: number; head?: number }[];
  /** vaccine id -> date given */
  vaccines: Record<string, ISODate>;
  milestones: string[];
}

export interface BabyLog {
  babyId: string;
  kind: 'sleep' | 'feed' | 'diaper' | 'cry';
  date: ISODate;
  /** HH:MM */
  time: string;
  type?: string;
  minutes?: number;
  amount?: number;
}

export interface ChatMessage { from: 'me' | 'team' | 'auto'; text: string; at: string }
export interface AskMessage { from: 'me' | 'ai'; text: string; seeDoctor?: string; urgent?: boolean }

export interface AppState {
  /** Demo only: pins "now" so the screens match the mockups. null on a real phone. */
  clock: string | null;
  signedIn: boolean;
  lang: Lang;
  profile: { name: string; dob: ISODate | null; phone: string; parentName: string; parentPhone: string };
  consent: {
    logs: boolean; terms: boolean; offers: boolean; at: string | null; parentAt: string | null;
    /** Asked once, at first use. */
    comment: boolean; ask: boolean;
  };
  stage: StageId | null;
  /** The question she stopped at, so she can carry on later. */
  quiz: { stage: StageId; question: string } | null;
  answers: Record<string, Answer>;

  periods: Period[];
  logs: Record<ISODate, DayLog>;
  tests: { date: ISODate; kind: 'ovulation' | 'pregnancy'; result: string }[];
  ready: string[];

  pregnancy: { due: ISODate; source: 'doctor' | 'scan' | 'period' } | null;
  scans: { date: ISODate; due: ISODate; length?: number; weight?: number }[];
  vitals: { at: string; weight?: number; upper?: number; lower?: number; symptoms: string[] }[];
  movement: { date: ISODate; answer: string }[];
  kicks: { at: string; minutes: number; count: number }[];
  kickRun: { at: string; count: number } | null;
  contractions: { at: string; seconds: number }[];
  contractionRun: string | null;

  babies: Baby[];
  babyId: string | null;
  babyLogs: BabyLog[];

  saved: string[];
  notUseful: string[];
  liked: string[];
  chats: Record<string, ChatMessage[]>;
  ask: { day: ISODate | null; used: number; messages: AskMessage[] };

  settings: {
    dailyTip: boolean; trackerReminders: boolean; community: boolean;
    tipTime: string; quietFrom: string; quietTo: string;
    phonePermission: 'ask' | 'granted' | 'denied';
    lock: boolean; pinHash: string | null; hidePreview: boolean;
  };
}

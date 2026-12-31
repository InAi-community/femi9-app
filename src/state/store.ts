import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { storage } from '@/services/storage';
import { type ISODate, toISO } from '@/lib/dates';
import type { AppState } from './types';

export const EMPTY: AppState = {
  clock: null, signedIn: false, lang: 'en',
  profile: { name: '', dob: null, phone: '', parentName: '', parentPhone: '' },
  consent: { logs: false, terms: false, offers: false, at: null, parentAt: null, comment: false, ask: false },
  stage: null, quiz: null, answers: {},
  periods: [], logs: {}, tests: [], ready: [],
  pregnancy: null, scans: [], vitals: [], movement: [], kicks: [], kickRun: null, contractions: [], contractionRun: null,
  babies: [], babyId: null, babyLogs: [],
  saved: [], notUseful: [], liked: [], chats: {}, ask: { day: null, used: 0, messages: [] },
  settings: {
    dailyTip: true, trackerReminders: true, community: true,
    tipTime: '08:30', quietFrom: '22:00', quietTo: '08:00',
    phonePermission: 'ask', lock: false, pinHash: null, hidePreview: true,
  },
};

interface Meta { loaded: boolean; demo: boolean; unlocked: boolean; loadedAt: number }

export const useApp = create<AppState & Meta>(() => ({ ...EMPTY, loaded: false, demo: false, unlocked: false, loadedAt: 0 }));

const dataOf = (s: AppState): AppState =>
  Object.fromEntries((Object.keys(EMPTY) as (keyof AppState)[]).map((k) => [k, s[k]])) as unknown as AppState;

/** Load what was saved on this phone. */
export async function hydrate() {
  const data = await storage.load();
  // Groups are filled in too, so a setting added in an update isn't missing from what an older version saved.
  const whole = { ...EMPTY, ...data, profile: { ...EMPTY.profile, ...data.profile }, consent: { ...EMPTY.consent, ...data.consent }, settings: { ...EMPTY.settings, ...data.settings }, ask: { ...EMPTY.ask, ...data.ask } };
  useApp.setState({ ...whole, loaded: true, demo: false, unlocked: false, loadedAt: Date.now() });
}
/** Show a sample woman's data (?frame=C1). It is never saved over the real data. */
export function hydrateDemo(seed: AppState) {
  useApp.setState({ ...seed, loaded: true, demo: true, unlocked: true, loadedAt: Date.now() });
}

let started = false;
/** Save after every change. */
export function startSaving() {
  if (started) return;
  started = true;
  useApp.subscribe((s) => {
    if (s.loaded && !s.demo) storage.save(dataOf(s));
  });
}

export const get = () => useApp.getState();
export const update = (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => useApp.setState(patch);
export function wipe() {
  useApp.setState({ ...EMPTY, demo: false, unlocked: false });
  return storage.clear();
}

/** "Now". In a demo the clock starts at the mockup's moment and runs from there. */
export function now(): Date {
  const { clock, loadedAt } = get();
  return clock ? new Date(new Date(clock).getTime() + (Date.now() - loadedAt)) : new Date();
}
/** Local "YYYY-MM-DDTHH:MM:SS" */
export function stamp(d = now()) {
  return `${toISO(d)}T${d.toTimeString().slice(0, 8)}`;
}
export const today = (): ISODate => toISO(now());

/** Re-renders with the time. Pass 1000 for timers; the default is enough to notice midnight. */
export function useNow(everyMs = 30_000) {
  const [t, set] = useState(now);
  useEffect(() => {
    const id = setInterval(() => set(now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return t;
}
/** Today's date. Checks the time as useNow does, but the page is only drawn again when the day changes. */
export function useToday(): ISODate {
  const [t, set] = useState(today);
  useEffect(() => {
    const id = setInterval(() => set(today()), 30_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

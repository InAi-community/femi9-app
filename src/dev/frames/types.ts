import type { AppState } from '@/state/types';
import type { PersonaId } from '../personas';

/** One drawing on the board, and how to show it in the app. */
export interface Frame {
  title: string;
  /** File name of the drawing: images/phone/<ref>.png */
  ref: string;
  /** Where it lives, with ?sheet=... if it is a sheet. */
  path: string;
  who: PersonaId;
  /** Changes to that woman's data. */
  state?: Partial<AppState> | ((s: AppState) => Partial<AppState>);
  /** Starting values read with useFrameUi(): half-typed codes, picked options, `toast`. */
  ui?: Record<string, unknown>;
}
export type Frames = Record<string, Frame>;

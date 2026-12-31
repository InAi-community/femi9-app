import type { ImageName } from '@/ui';

/** Whole-page messages. Open one with resetTo('/status/server'). */
export const STATUS = {
  server: { title: 'That didn’t work', text: 'The problem is on our side, and your logs are safe. Please try again in a minute.', button: 'Try again', help: true },
  maintenance: { title: 'Back in a little while', text: 'We’re making some updates. Your logs are safe.', button: 'Check again', help: false },
  update: { title: 'Time for an update', text: 'This version no longer works. The new one takes a minute to install.', button: 'Update the app', help: false },
  session: { title: 'Please sign in again', text: 'It’s been a while. Your logs are waiting for you.', button: 'Sign in', help: false },
} as const satisfies Record<string, { title: string; text: string; button: string; help: boolean }>;
export type StatusId = keyof typeof STATUS;
export const STATUS_PIC: ImageName = 'v-moon';

/** TODO(client): the App Store number, once the iPhone app is listed. */
export const STORE = { android: 'https://play.google.com/store/apps/details?id=in.femi9.app', ios: 'https://apps.apple.com/in/search?term=femi9' };

import { useFrameUi } from '@/ui/nav';

/**
 * TODO(backend): return true while her data is syncing for the first time. The style guide shows the
 * grey shapes after 0.3 seconds, and "This is taking longer than usual" after 8.
 */
export const useFirstLoad = () => useFrameUi()('loading', false);

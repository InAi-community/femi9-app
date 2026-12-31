import { useNetwork } from '@/services/network';
import { useFrameUi } from '@/ui/nav';

export function useOnline() {
  const real = useNetwork();
  return useFrameUi()('offline', false) ? false : real;
}

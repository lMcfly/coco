/** Réseau coupé / revenu : un petit mot clair (web.dev : dire « le réseau », pas « offline »). */
import { toast } from './toast/toasts.svelte';

export function watchNetwork(): void {
  window.addEventListener('offline', () => {
    void toast('Le réseau est coupé. Ta progression reste sur le téléphone.', {
      icon: '📡',
      kind: 'error',
      duration: 4000,
    });
  });
  window.addEventListener('online', () => {
    void toast('Réseau revenu !', { icon: '✅', kind: 'success' });
  });
}

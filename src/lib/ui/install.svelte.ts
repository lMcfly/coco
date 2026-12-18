/**
 * Installation sur Android / ordinateur (web.dev « customize install ») : on garde
 * l'événement `beforeinstallprompt` pour proposer « Installer Coco » au bon moment
 * (joueur qui revient), au lieu de la bannière du navigateur. iPhone : guide existant.
 */
import { toast } from './toast/toasts.svelte';
import { loadPrefs, updatePrefs } from '../storage/prefs';

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

class Install {
  /** Vrai quand le navigateur accepte d'installer l'app maintenant. */
  available = $state(false);
  private event: InstallEvent | null = null;

  init(): void {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.event = e as InstallEvent;
      this.available = true;
    });
    window.addEventListener('appinstalled', () => {
      this.event = null;
      this.available = false;
      void toast('Coco est sur ton écran d’accueil !', { kind: 'success', icon: '📲' });
    });
  }

  /** Ouvre la fenêtre d'installation (une seule fois par événement). */
  async prompt(): Promise<void> {
    const event = this.event;
    if (!event) return;
    this.event = null;
    this.available = false;
    await event.prompt();
    await event.userChoice;
  }

  /** Propose l'installation au plus une fois par semaine, à un joueur qui revient. */
  suggest(daysPlayed: number, today: string): void {
    if (!this.available || daysPlayed < 2) return;
    const last = loadPrefs(localStorage).installAsked;
    if (last && Date.parse(today) - Date.parse(last) < 7 * 86_400_000) return;
    updatePrefs(localStorage, { installAsked: today });
    void toast('Installe Coco : il t’attendra sur ton écran d’accueil', {
      label: 'Touche ici',
      icon: '📲',
      duration: 6000,
      onclick: () => void this.prompt(),
    });
  }
}

export const install = new Install();

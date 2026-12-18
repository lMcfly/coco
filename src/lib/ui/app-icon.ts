/** Icône de l'app : guide de mise à jour (iPhone) et pastille « quiz à faire ». */
import { ICON_VERSION, loadPrefs, updatePrefs } from '../storage/prefs';
import { isInstalled, isIos } from './notifications';

/**
 * iPhone : l'icône de l'écran d'accueil est figée à l'installation, aucune app web ne peut
 * la changer. On propose donc une fois le guide de réinstallation. (Android la met à jour
 * tout seul en quelques jours.)
 */
export function needsIconUpdate(): boolean {
  return isIos() && isInstalled() && loadPrefs(localStorage).icon < ICON_VERSION;
}

/** Cet appareil a l'icône actuelle (nouvelle installation) ou a déjà vu le guide. */
export function markIconCurrent(): void {
  updatePrefs(localStorage, { icon: ICON_VERSION });
}

type BadgeNavigator = Navigator & {
  setAppBadge?: (n?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

/** Pastille sur l'icône quand le quiz du jour attend (ignoré si non pris en charge). */
export function setQuizBadge(waiting: boolean): void {
  const nav = navigator as BadgeNavigator;
  const done = waiting ? nav.setAppBadge?.(1) : nav.clearAppBadge?.();
  done?.catch(() => undefined);
}

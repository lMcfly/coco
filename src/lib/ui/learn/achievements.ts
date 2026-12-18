/** Succès : calcul depuis la progression + mémoire des succès déjà fêtés (cet appareil). */
import { app } from '../../app/app.svelte';
import { newlyUnlocked, unlockedIds } from '../../core/achievements';
import { computeStats } from '../../core/stats';
import { championMonths } from '../../core/ranking';
import { loadFriends } from './friends';
import { loadPrefs, updatePrefs } from '../../storage/prefs';

export function currentStats() {
  return computeStats(app.progress.days, app.schedule, app.today);
}

export function extraOf() {
  const name = app.progress.player?.name ?? '';
  const champion = championMonths(name, app.progress.days, loadFriends(), app.today).length;
  const survival = loadPrefs(localStorage).survival.best;
  return { chests: app.progress.chestsSeen.length, champion, survival };
}

/** Succès débloqués pas encore fêtés (et désormais marqués comme fêtés). */
export function takeNewAchievements(): string[] {
  const unlocked = unlockedIds(currentStats(), extraOf());
  const prefs = loadPrefs(localStorage);
  const fresh = newlyUnlocked(unlocked, prefs.achievements);
  if (fresh.length) updatePrefs(localStorage, { achievements: [...prefs.achievements, ...fresh] });
  return fresh;
}

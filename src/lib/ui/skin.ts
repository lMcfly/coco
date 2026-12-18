/** Ambiance de couleur (Réglages) : `data-skin` sur <html>, si elle est débloquée. */
import { activeSkin, type SkinId } from '../core/skins';
import { loadPrefs, updatePrefs } from '../storage/prefs';

function apply(skin: SkinId): void {
  const root = document.documentElement;
  if (skin === 'theme') delete root.dataset.skin;
  else root.dataset.skin = skin;
  // Android : la barre du navigateur suit le fond.
  const bg = getComputedStyle(root).getPropertyValue('--c-bg').trim();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
}

/** À chaque démarrage : l'ambiance choisie, si le joueur a (toujours) assez de succès. */
export function initSkin(achievements: number): void {
  apply(activeSkin(loadPrefs(localStorage).skin, achievements));
}

export function currentSkin(): SkinId {
  return loadPrefs(localStorage).skin;
}

export function setSkin(skin: SkinId): void {
  updatePrefs(localStorage, { skin });
  apply(skin);
}

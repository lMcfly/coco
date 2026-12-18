/** Ambiances de couleur, débloquées par le nombre de succès. Pur. */
export const SKIN_IDS = ['theme', 'ocean', 'corail', 'menthe', 'nuit', 'or'] as const;
export type SkinId = (typeof SKIN_IDS)[number];

export type Skin = {
  id: SkinId;
  name: string;
  /** Succès nécessaires pour la débloquer. */
  need: number;
  /** Aperçu : fond, accent. */
  swatch: [string, string];
};

export const SKINS: readonly Skin[] = [
  { id: 'theme', name: 'Thème du mois', need: 0, swatch: ['#fff8e7', '#9a5a00'] },
  { id: 'ocean', name: 'Océan', need: 2, swatch: ['#eaf6fb', '#0067a3'] },
  { id: 'corail', name: 'Corail', need: 4, swatch: ['#fff2ee', '#b8452a'] },
  { id: 'menthe', name: 'Menthe', need: 6, swatch: ['#effaf4', '#157a47'] },
  { id: 'nuit', name: 'Nuit étoilée', need: 8, swatch: ['#10162b', '#7cc4ff'] },
  { id: 'or', name: 'Or massif', need: 11, swatch: ['#1a140a', '#f5c542'] },
];

export function isSkinUnlocked(skin: Skin, achievements: number): boolean {
  return achievements >= skin.need;
}

/** Ambiance à appliquer : celle choisie si elle est (toujours) débloquée, sinon le thème. */
export function activeSkin(chosen: SkinId, achievements: number): SkinId {
  const skin = SKINS.find((s) => s.id === chosen);
  return skin && isSkinUnlocked(skin, achievements) ? chosen : 'theme';
}

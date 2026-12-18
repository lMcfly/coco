/**
 * Sauvegarde exportable (SPEC §11) : un code texte à copier, ou le même contenu en fichier.
 * Code = `COCO1.` + JSON encodé en base64url. L'import accepte le code OU le JSON brut
 * (contenu d'un fichier), le migre et le valide ; il REMPLACE la progression actuelle.
 */
import { fromBase64Url, toBase64Url } from '../core/b64';
import { parseProgress, progressSchema, type Progress } from './progress';

export const BACKUP_PREFIX = 'COCO1.';

/** JSON lisible, pour un fichier `coco-sauvegarde-AAAA-MM-JJ.json`. */
export function exportBackupJson(p: Progress): string {
  return JSON.stringify(progressSchema.parse(p), null, 2);
}

/** Code compact à copier-coller. */
export function exportBackupCode(p: Progress): string {
  return BACKUP_PREFIX + toBase64Url(JSON.stringify(progressSchema.parse(p)));
}

/** Ancre d'un lien de déménagement : `…/coco/#sauvegarde=COCO1.…`. */
export const MOVE_ANCHOR = 'sauvegarde=';

/**
 * Lien qui contient la sauvegarde (dans l'ancre : jamais envoyée au serveur). Un seul
 * « copier » sert à la fois d'adresse à ouvrir dans Safari et de code à recoller.
 */
export function moveLink(p: Progress, appUrl: string): string {
  return `${appUrl}#${MOVE_ANCHOR}${exportBackupCode(p)}`;
}

/** Code de sauvegarde trouvé dans un texte (code seul, lien de déménagement…), ou null. */
export function findBackupCode(text: string): string | null {
  return /COCO1\.[A-Za-z0-9_-]+/.exec(text)?.[0] ?? null;
}

/** Lit un code (seul ou dans un lien) ou un JSON de sauvegarde ; erreur lisible si invalide. */
export function importBackup(input: string): Progress {
  const text = input.trim();
  const code = findBackupCode(text);
  let json: string;
  try {
    json = code ? fromBase64Url(code.slice(BACKUP_PREFIX.length)) : text;
    return parseProgress(JSON.parse(json));
  } catch (error) {
    // JSON.parse, atob et parseProgress ne lèvent que des Error.
    throw new Error(`Sauvegarde illisible (${(error as Error).message})`, { cause: error });
  }
}

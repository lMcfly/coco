/**
 * Illustration d'une question : photo + court texte tirés du résumé d'un article Wikipédia
 * (API REST `page/summary`). Logique pure : lecture et nettoyage de la réponse.
 */

export const WIKI_SUMMARY_URL = 'https://fr.wikipedia.org/api/rest_v1/page/summary/';
/** Largeur de vignette demandée (pas standard Wikimedia) : nette sur un écran de téléphone. */
export const THUMB_WIDTH = 960;
export const EXTRACT_MAX = 240;

export interface Illustration {
  title: string;
  extract: string;
  pageUrl: string;
  image: { src: string; width: number; height: number; fileUrl: string } | null;
}

/** URL de l'API pour un titre d'article (« Abbey Road » → …/Abbey_Road). */
export function summaryUrl(title: string): string {
  return WIKI_SUMMARY_URL + encodeURIComponent(title.trim().replace(/ /g, '_'));
}

/** Coupe le texte à la fin d'une phrase, sans dépasser `max` caractères. */
export function shortExtract(text: string, max = EXTRACT_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const end = cut.lastIndexOf('. ');
  return end > max / 3 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** Page de description du fichier (auteur + licence) à partir de l'URL de l'image. */
export function fileDescriptionUrl(src: string): string {
  const match =
    /upload\.wikimedia\.org\/wikipedia\/([^/]+)\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/.exec(
      src,
    );
  if (!match) return src;
  const [, wiki, file] = match;
  const host = wiki === 'commons' ? 'commons.wikimedia.org' : `${wiki}.wikipedia.org`;
  return `https://${host}/wiki/File:${file}`;
}

type Pic = { source?: unknown; width?: unknown; height?: unknown };

function readPic(value: unknown): { source: string; width: number; height: number } | null {
  const pic = value as Pic | undefined;
  if (
    !pic ||
    typeof pic.source !== 'string' ||
    !pic.source.startsWith('https://upload.wikimedia.org/')
  )
    return null;
  if (typeof pic.width !== 'number' || typeof pic.height !== 'number') return null;
  return { source: pic.source, width: pic.width, height: pic.height };
}

/** Image affichée : vignette agrandie à THUMB_WIDTH, ou l'original s'il est plus petit. */
function pickImage(original: ReturnType<typeof readPic>, thumb: ReturnType<typeof readPic>) {
  const base = original ?? thumb;
  if (!base) return null;
  const fileUrl = fileDescriptionUrl(base.source);
  if (original && original.width <= THUMB_WIDTH)
    return { src: original.source, width: original.width, height: original.height, fileUrl };
  if (!thumb || !/\/\d+px-/.test(thumb.source))
    return { src: base.source, width: base.width, height: base.height, fileUrl };
  const ratio = thumb.height / thumb.width;
  return {
    src: thumb.source.replace(/\/\d+px-/, `/${THUMB_WIDTH}px-`),
    width: THUMB_WIDTH,
    height: Math.round(THUMB_WIDTH * ratio),
    fileUrl,
  };
}

/** Réponse inconnue de l'API → illustration, ou null (page absente, homonymie…). */
export function parseSummary(data: unknown): Illustration | null {
  if (typeof data !== 'object' || data === null) return null;
  const d = data as Record<string, unknown>;
  if (d.type !== 'standard' || typeof d.title !== 'string') return null;
  const urls = d.content_urls as { mobile?: { page?: unknown } } | undefined;
  const pageUrl = typeof urls?.mobile?.page === 'string' ? urls.mobile.page : '';
  return {
    title: d.title,
    extract: typeof d.extract === 'string' ? shortExtract(d.extract) : '',
    pageUrl,
    image: pickImage(readPic(d.originalimage), readPic(d.thumbnail)),
  };
}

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
  /** `maxWidth` : largeur de l'original (0 = pas de vignettes à d'autres tailles). */
  image: { src: string; width: number; height: number; fileUrl: string; maxWidth: number } | null;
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

function plain(pic: NonNullable<ReturnType<typeof readPic>>) {
  return { src: pic.source, width: pic.width, height: pic.height, maxWidth: 0 };
}

/** Image affichée : vignette agrandie à THUMB_WIDTH, ou l'original s'il est plus petit. */
function pickImage(original: ReturnType<typeof readPic>, thumb: ReturnType<typeof readPic>) {
  const base = original ?? thumb;
  if (!base) return null;
  const fileUrl = fileDescriptionUrl(base.source);
  if (original && original.width <= THUMB_WIDTH) return { ...plain(original), fileUrl };
  const sized = thumb && thumbAt(thumb.source, THUMB_WIDTH);
  if (!thumb || !sized) return { ...plain(base), fileUrl };
  return {
    src: sized,
    width: THUMB_WIDTH,
    height: Math.round((THUMB_WIDTH * thumb.height) / thumb.width),
    fileUrl,
    maxWidth: original?.width ?? THUMB_WIDTH,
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

/* ---------- Plan B : autres photos de l'article, autres titres ---------- */

export const WIKI_MEDIA_URL = 'https://fr.wikipedia.org/api/rest_v1/page/media-list/';
/** Largeurs standard de Wikimedia (vignettes déjà prêtes côté serveur). */
export const SRCSET_WIDTHS = [500, 960, 1280] as const;

export function mediaListUrl(title: string): string {
  return WIKI_MEDIA_URL + encodeURIComponent(title.trim().replace(/ /g, '_'));
}

/** Vignette Wikimedia à une largeur donnée (null si l'URL n'est pas une vignette). */
export function thumbAt(src: string, width: number): string | null {
  return /\/\d+px-/.test(src) ? src.replace(/\/\d+px-/, `/${width}px-`) : null;
}

/** Place prise par la photo : toute la largeur du téléphone, 600 px au plus. */
export const IMG_SIZES = '(max-width: 640px) 100vw, 600px';

/** `srcset` adapté à l'écran : le téléphone choisit la taille utile (nette sans gaspiller). */
export function srcsetFor(src: string, maxWidth: number): string {
  if (maxWidth <= 0 || !thumbAt(src, 1)) return '';
  return SRCSET_WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${thumbAt(src, w)} ${w}w`)
    .join(', ');
}

type MediaItem = { type?: unknown; showInGallery?: unknown; srcset?: unknown; title?: unknown };

/** Première photo de galerie d'un article (`page/media-list`), ou null. */
export function parseMediaList(data: unknown): Illustration['image'] {
  const items = (data as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) return null;
  for (const raw of items as MediaItem[]) {
    if (raw.type !== 'image' || raw.showInGallery !== true || !Array.isArray(raw.srcset)) continue;
    const last = (raw.srcset.at(-1) as { src?: unknown } | undefined)?.src;
    if (typeof last !== 'string') continue;
    const src = last.startsWith('//') ? `https:${last}` : last;
    if (!src.startsWith('https://upload.wikimedia.org/')) continue;
    return { src, width: 0, height: 0, fileUrl: fileDescriptionUrl(src), maxWidth: 0 };
  }
  return null;
}

/** Titres à essayer, dans l'ordre : `wiki` de la question, puis le texte de la bonne réponse. */
export function candidateTitles(wiki: string | undefined, answer: string | undefined): string[] {
  const titles = [wiki, answer]
    .map((t) => t?.trim() ?? '')
    .filter((t) => t.length >= 2 && t.length <= 60 && !/^[\d\s.,%€$-]+$/.test(t));
  return [...new Set(titles)];
}

/** Photo en hauteur (portrait, affiche) : affichée entière sur fond flou plutôt que rognée. */
export function isTall(width: number, height: number): boolean {
  return width > 0 && height / width > 0.85;
}

/* ---------- Photo ciblée : recherche Wikimedia Commons (champ `photo`) ---------- */

export const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';

/** Recherche de photos (fichiers bitmap) sur Commons ; CORS autorisé via `origin=*`. */
/** Réponse « recherche trop occupée » de Commons (HTTP 200 mais erreur) : à réessayer. */
export function isSearchBusy(data: unknown): boolean {
  const code = (data as { error?: { code?: unknown } } | null)?.error?.code;
  return typeof code === 'string' && code.includes('too-busy');
}

/** Choix de photo séparés par « | », essayés dans l'ordre (ex. « File:A.jpg | lion »). */
export function photoChoices(photo: string | undefined): string[] {
  return (photo ?? '')
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Requête Commons : un nom exact (« File:… », choisi à la main, le plus fiable) ou des
 * mots-clés (recherche, 8 résultats classés).
 */
export function commonsSearchUrl(query: string, limit = 8): string {
  const q = query.trim();
  const target: Record<string, string> = /^File:/i.test(q)
    ? { titles: q }
    : {
        generator: 'search',
        gsrnamespace: '6',
        gsrlimit: String(limit),
        gsrsearch: `${q} filetype:bitmap`,
      };
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    ...target,
    prop: 'imageinfo',
    iiprop: 'url|size|mime',
    iiurlwidth: String(THUMB_WIDTH),
  });
  return `${COMMONS_API}?${params.toString()}`;
}

type CommonsPage = {
  index?: unknown;
  imageinfo?: {
    mime?: unknown;
    thumburl?: unknown;
    thumbwidth?: unknown;
    thumbheight?: unknown;
    descriptionurl?: unknown;
  }[];
};

/** Résultats Commons convenables (vraies photos assez grandes), par pertinence. */
export function commonsImages(data: unknown): NonNullable<Illustration['image']>[] {
  const pages = (data as { query?: { pages?: unknown } } | null)?.query?.pages;
  if (!pages || typeof pages !== 'object') return [];
  const ranked = (Object.values(pages) as CommonsPage[]).sort(
    (a, b) => Number(a.index ?? 99) - Number(b.index ?? 99),
  );
  const images: NonNullable<Illustration['image']>[] = [];
  for (const page of ranked) {
    const info = page.imageinfo?.[0];
    if (!info || !/^image\/(jpeg|png|webp)$/.test(String(info.mime))) continue;
    const { thumburl: src, thumbwidth: w, thumbheight: h, descriptionurl: file } = info;
    if (typeof src !== 'string' || !src.startsWith('https://upload.wikimedia.org/')) continue;
    if (typeof w !== 'number' || typeof h !== 'number' || w < 400) continue;
    const fileUrl = typeof file === 'string' ? file : fileDescriptionUrl(src);
    images.push({ src, width: w, height: h, fileUrl, maxWidth: 0 });
  }
  return images;
}

/** Meilleur résultat Commons, ou null. */
export function parseCommonsSearch(data: unknown): Illustration['image'] {
  return commonsImages(data)[0] ?? null;
}

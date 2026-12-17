import {
  candidateTitles,
  commonsSearchUrl,
  parseCommonsSearch,
  photoChoices,
  isSearchBusy,
  IMG_SIZES,
  srcsetFor,
  mediaListUrl,
  parseMediaList,
  parseSummary,
  summaryUrl,
  type Illustration,
} from '../core/illustration';

const cache = new Map<string, Promise<Illustration | null>>();

async function getJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** Un titre : photo principale de l'article, sinon première photo de sa galerie. */
async function fromTitle(title: string): Promise<Illustration | null> {
  const ill = parseSummary(await getJson(summaryUrl(title)));
  if (!ill || ill.image) return ill;
  return { ...ill, image: parseMediaList(await getJson(mediaListUrl(ill.title))) };
}

/** Essaie chaque titre jusqu'à trouver une photo ; garde au moins le premier résumé. */
async function resolve(titles: string[]): Promise<Illustration | null> {
  let firstText: Illustration | null = null;
  for (const title of titles) {
    const ill = await fromTitle(title);
    if (ill?.image) return firstText ? { ...ill, extract: firstText.extract || ill.extract } : ill;
    firstText ??= ill;
  }
  return firstText;
}

/** Photo trouvée par recherche Commons (null si rien de convenable). */
/** Recherche Commons, réessayée quand le moteur répond « trop occupé ». */
export async function searchCommons(query: string, limit?: number): Promise<unknown> {
  for (let attempt = 0; ; attempt += 1) {
    const data = await getJson(commonsSearchUrl(query, limit));
    if (!isSearchBusy(data) || attempt === 4) return data;
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
  }
}

async function fromCommons(photo: string | undefined): Promise<Illustration['image']> {
  for (const query of photoChoices(photo)) {
    const image = parseCommonsSearch(await searchCommons(query));
    if (image) return image;
  }
  return null;
}

/**
 * Photo + texte d'une question. Ordre : la photo ciblée (`photo`, recherche Commons),
 * sinon la photo de l'article `wiki` ou de la réponse, sinon une recherche Commons sur la
 * réponse. Le texte « Le savais-tu ? » vient toujours de l'article Wikipédia.
 */
async function resolveAll(
  photo: string | undefined,
  titles: string[],
  answer: string | undefined,
): Promise<Illustration | null> {
  const [picked, ill] = await Promise.all([fromCommons(photo), resolve(titles)]);
  const image = picked ?? ill?.image ?? (await fromCommons(answer));
  if (!image) return ill;
  return { ...(ill ?? { title: answer ?? '', extract: '', pageUrl: '' }), image };
}

/**
 * Illustration d'une question (photo + résumé), chargée par le téléphone (CORS autorisé,
 * mise en cache par le service worker). Null si rien ou hors ligne.
 */
export function fetchIllustration(
  wiki?: string,
  answer?: string,
  photo?: string,
): Promise<Illustration | null> {
  const titles = candidateTitles(wiki, answer);
  const key = [photo ?? '', ...titles].join('|');
  if (!titles.length && !photo) return Promise.resolve(null);
  let pending = cache.get(key);
  if (!pending) {
    pending = resolveAll(photo, titles, answer);
    cache.set(key, pending);
  }
  return pending;
}

/** Précharge la photo (pour qu'elle soit déjà là au moment de la réponse). */
export function preloadIllustration(wiki?: string, answer?: string, photo?: string): void {
  void fetchIllustration(wiki, answer, photo).then((ill) => {
    if (!ill?.image) return;
    // Mêmes srcset/sizes que l'affichage : le téléphone télécharge une seule fois la bonne taille.
    const img = new Image();
    img.sizes = IMG_SIZES;
    img.srcset = srcsetFor(ill.image.src, ill.image.maxWidth);
    img.src = ill.image.src;
  });
}

import {
  candidateTitles,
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

/**
 * Illustration d'une question (photo + résumé Wikipédia), chargée par le téléphone
 * (CORS autorisé, mise en cache par le service worker). Null si rien ou hors ligne.
 */
export function fetchIllustration(wiki?: string, answer?: string): Promise<Illustration | null> {
  const titles = candidateTitles(wiki, answer);
  const key = titles.join('|');
  if (!key) return Promise.resolve(null);
  let pending = cache.get(key);
  if (!pending) {
    pending = resolve(titles);
    cache.set(key, pending);
  }
  return pending;
}

/** Précharge la photo (pour qu'elle soit déjà là au moment de la réponse). */
export function preloadIllustration(wiki?: string, answer?: string): void {
  void fetchIllustration(wiki, answer).then((ill) => {
    if (!ill?.image) return;
    // Mêmes srcset/sizes que l'affichage : le téléphone télécharge une seule fois la bonne taille.
    const img = new Image();
    img.sizes = IMG_SIZES;
    img.srcset = srcsetFor(ill.image.src, ill.image.maxWidth);
    img.src = ill.image.src;
  });
}

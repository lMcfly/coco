import { parseSummary, summaryUrl, type Illustration } from '../core/illustration';

const cache = new Map<string, Promise<Illustration | null>>();

/**
 * Illustration d'un article Wikipédia (photo + résumé), chargée par le téléphone
 * (CORS autorisé). Mémorisée pour la session ; null si absente ou hors ligne.
 */
export function fetchIllustration(title: string | undefined): Promise<Illustration | null> {
  if (!title) return Promise.resolve(null);
  let pending = cache.get(title);
  if (!pending) {
    pending = fetch(summaryUrl(title))
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => parseSummary(data))
      .catch(() => null);
    cache.set(title, pending);
  }
  return pending;
}

/** Précharge la photo (pour qu'elle soit déjà là au moment de la réponse). */
export function preloadIllustration(title: string | undefined): void {
  void fetchIllustration(title).then((ill) => {
    if (ill?.image) new Image().src = ill.image.src;
  });
}

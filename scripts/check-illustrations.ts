/**
 * Vérifie que chaque question à venir aura une photo (même logique que l'app :
 * article `wiki`, sa galerie, puis la bonne réponse). Informatif : ne bloque rien.
 * Usage : npx tsx scripts/check-illustrations.ts [AAAA-MM-JJ de départ]
 */
import { appendFileSync, readdirSync } from 'node:fs';
import { todayKey } from '../src/lib/core/dates';
import { commonsImages, commonsSearchUrl, photoChoices } from '../src/lib/core/illustration';
import { fetchIllustration } from '../src/lib/data/illustration';
import { readJson } from './lib/files';

type Q = {
  id: string;
  question: string;
  choices: string[];
  answer: number;
  wiki?: string;
  photo?: string;
};

// Wikimedia demande un User-Agent explicite aux robots (générique : aucune donnée perso)
// et limite le débit : on patiente et on réessaie sur 429.
const baseFetch = globalThis.fetch;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let limited = 0;
globalThis.fetch = async (input, init) => {
  for (let attempt = 0; ; attempt += 1) {
    const res = await baseFetch(input, {
      ...init,
      headers: { 'User-Agent': 'quiz-illustration-audit/1.0 (educational quiz; contact via repo)' },
    });
    if (res.status !== 429 || attempt === 5) {
      if (res.status === 429) limited += 1;
      return res;
    }
    await sleep(Number(res.headers.get('retry-after') ?? 0) * 1000 || 2000 * 2 ** attempt);
  }
};

const from = process.argv[2] ?? todayKey(new Date());
const files = readdirSync('public/questions')
  .filter((f) => f.endsWith('.json') && f.slice(0, 10) >= from)
  .sort();

const rows: string[] = [];
const picks: string[] = [];
const fileName = (url: string) => decodeURIComponent(url.split(/File:|Fichier:/).pop() ?? '');

/** Mots-clés `photo` : liste les fichiers trouvés, pour en fixer un (« File:… »). */
async function candidates(id: string, photo: string | undefined): Promise<void> {
  for (const query of photoChoices(photo).filter((p) => !/^File:/i.test(p))) {
    const res = await fetch(commonsSearchUrl(query, 30));
    const data: unknown = res.ok ? await res.json() : null;
    const found = commonsImages(data).map((i) => fileName(i.fileUrl));
    if (res.ok && !found.length)
      console.log(`diag ${query}: ${JSON.stringify(data).slice(0, 600)}`);
    const none = res.ok ? 'rien' : `erreur HTTP ${res.status}`;
    picks.push(`- ${id} « ${query} » : ${found.slice(0, 12).join(' · ') || none}`);
    await sleep(700);
  }
}
let missing = 0;
let total = 0;
for (const file of files) {
  const day = readJson(`public/questions/${file}`, {}) as { sets?: Record<string, Q[]> };
  for (const q of Object.values(day.sets ?? {}).flat()) {
    total += 1;
    const answer = q.choices[q.answer];
    const ill = await fetchIllustration(q.wiki, answer, q.photo);
    await sleep(700);
    // Nom du fichier retenu : permet de juger d'un coup d'œil si la photo colle à la réponse.
    const picture = ill?.image ? fileName(ill.image.fileUrl) : '';
    await candidates(q.id, q.photo);
    if (!picture) missing += 1;
    rows.push(`| ${q.id} | ${answer} | ${q.photo ?? '—'} | ${picture || '❌ aucune'} |`);
  }
}

const report = [
  `### Illustrations : ${total - missing}/${total} questions avec photo`,
  '',
  '| Question | Réponse | photo (recherche) | Image retenue |',
  '|---|---|---|---|',
  ...rows,
  ...(picks.length ? ['', '#### Candidats Commons (mots-clés)', ...picks] : []),
].join('\n');
console.log(report);
if (limited)
  console.log(
    `⚠️ ${limited} requête(s) refusée(s) par Wikipédia (trop rapides) : résultat incomplet.`,
  );
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');

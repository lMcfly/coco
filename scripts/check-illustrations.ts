/**
 * Vérifie que chaque question à venir aura une photo (même logique que l'app :
 * article `wiki`, sa galerie, puis la bonne réponse). Informatif : ne bloque rien.
 * Usage : npx tsx scripts/check-illustrations.ts [AAAA-MM-JJ de départ]
 */
import { appendFileSync, readdirSync } from 'node:fs';
import { todayKey } from '../src/lib/core/dates';
import { fetchIllustration } from '../src/lib/data/illustration';
import { readJson } from './lib/files';

type Q = { id: string; question: string; choices: string[]; answer: number; wiki?: string };

// Wikimedia demande un User-Agent explicite aux robots (générique : aucune donnée perso).
const baseFetch = globalThis.fetch;
globalThis.fetch = (input, init) =>
  baseFetch(input, { ...init, headers: { 'User-Agent': 'quiz-illustration-audit/1.0' } });

const from = process.argv[2] ?? todayKey(new Date());
const files = readdirSync('public/questions')
  .filter((f) => f.endsWith('.json') && f.slice(0, 10) >= from)
  .sort();

const rows: string[] = [];
let missing = 0;
let total = 0;
for (const file of files) {
  const day = readJson(`public/questions/${file}`, {}) as { sets?: Record<string, Q[]> };
  for (const q of Object.values(day.sets ?? {}).flat()) {
    total += 1;
    const ill = await fetchIllustration(q.wiki, q.choices[q.answer]);
    await new Promise((r) => setTimeout(r, 150));
    if (ill?.image) continue;
    missing += 1;
    const why = ill ? 'article sans photo' : 'article introuvable';
    rows.push(`| ${q.id} | ${q.wiki ?? '—'} | ${q.choices[q.answer]} | ${why} |`);
  }
}

const report = [
  `### Illustrations : ${total - missing}/${total} questions avec photo`,
  '',
  ...(missing
    ? ['| Question | wiki | Réponse | Problème |', '|---|---|---|---|', ...rows]
    : ['Toutes les questions ont une photo.']),
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');

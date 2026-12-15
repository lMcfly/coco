import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const THEMES_FILE = 'public/data/themes.json';
export const historyFile = (theme: string) => `public/data/history/${theme}.json`;
export const questionsFile = (date: string) => `public/questions/${date}.json`;

/** JSON lu depuis le disque, ou `fallback` si le fichier n'existe pas. */
export function readJson(path: string, fallback: unknown): unknown {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8')) as unknown;
}

/** JSON écrit lisiblement (2 espaces, retour final) pour des diffs propres. */
export function writeJson(path: string, data: unknown): void {
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
}

/** Sortie pour GitHub Actions (`$GITHUB_OUTPUT`), ou console en local. */
export function setOutput(values: Record<string, string | number>): void {
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}`);
  const target = process.env.GITHUB_OUTPUT;
  if (target) writeFileSync(target, `${lines.join('\n')}\n`, { flag: 'a' });
  else console.log(lines.join('\n'));
}

/**
 * Valide un fichier de questions (zod + date + thème du mois + anti-doublon).
 * Usage : tsx scripts/validate-questions.ts [--check] public/questions/AAAA-MM-JJ.json
 * Sans --check, ajoute les empreintes à public/data/history/<theme>.json.
 */
import { mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { monthOf } from '../src/lib/core/dates';
import { parseQuestionFile } from '../src/lib/schema/question';
import { parseSchedule } from './lib/day';
import { historyFile, readJson, THEMES_FILE, writeJson } from './lib/files';
import {
  appendHistory,
  findDuplicates,
  findInternalDuplicates,
  historySchema,
} from './lib/history';

function fail(errors: string[]): never {
  console.error(`❌ Fichier refusé :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const check = args.includes('--check');
const path = args.find((a) => !a.startsWith('--'));
if (!path) fail(['Chemin du fichier manquant']);

let data: unknown;
try {
  data = readJson(path, undefined);
} catch (error) {
  fail([`JSON illisible : ${(error as Error).message}`]);
}
if (data === undefined) fail([`Fichier introuvable : ${path}`]);

const parsed = parseQuestionFile(data);
if (!parsed.ok) fail(parsed.errors);
const file = parsed.file;

const errors: string[] = [];
if (basename(path) !== `${file.date}.json`) errors.push(`Le nom doit être ${file.date}.json`);
const expected = parseSchedule(readJson(THEMES_FILE, {}))[monthOf(file.date)];
if (expected && expected !== file.theme) {
  errors.push(`Thème « ${file.theme} » ≠ thème du mois « ${expected} »`);
}
const history = historySchema.parse(readJson(historyFile(file.theme), []));
errors.push(...findInternalDuplicates(file), ...findDuplicates(file, history));
if (errors.length > 0) fail(errors);

if (!check) {
  mkdirSync('public/data/history', { recursive: true });
  writeJson(historyFile(file.theme), appendHistory(history, file));
}
console.log(`✅ ${path} valide${check ? '' : ' — historique mis à jour'}`);

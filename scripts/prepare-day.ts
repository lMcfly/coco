/**
 * Prépare la génération du jour : thème (tiré au sort si absent), difficulté,
 * historique compact pour le prompt. Usage : tsx scripts/prepare-day.ts [AAAA-MM-JJ]
 * Sorties (GITHUB_OUTPUT) : date, day, theme, theme_name, difficulty, history_file, exists.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { isDateKey, todayKey } from '../src/lib/core/dates';
import { parseSchedule, planDay } from './lib/day';
import {
  historyFile,
  questionsFile,
  readJson,
  setOutput,
  THEMES_FILE,
  writeJson,
} from './lib/files';
import { historyForPrompt, historySchema } from './lib/history';

const date = process.argv[2] || todayKey();
if (!isDateKey(date)) throw new Error(`Date invalide : ${date}`);

const plan = planDay(parseSchedule(readJson(THEMES_FILE, {})), date);
if (plan.newSchedule) {
  writeJson(THEMES_FILE, plan.newSchedule);
  console.log(`🎲 Thème tiré au sort pour ${date.slice(0, 7)} : ${plan.themeName}`);
}

const history = historySchema.parse(readJson(historyFile(plan.theme), []));
mkdirSync('.cache', { recursive: true });
const promptHistory = '.cache/history.txt';
writeFileSync(promptHistory, historyForPrompt(history));

setOutput({
  date,
  day: plan.day,
  theme: plan.theme,
  theme_name: plan.themeName,
  difficulty: plan.difficulty,
  history_file: promptHistory,
  exists: existsSync(questionsFile(date)) ? 'true' : 'false',
});

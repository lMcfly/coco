/**
 * Choisit le thème d'un mois futur (workflow choose-theme).
 * Usage : tsx scripts/choose-theme.ts <theme> [AAAA-MM]  (défaut : mois prochain)
 */
import { addMonths, isMonthKey, monthOf, todayKey } from '../src/lib/core/dates';
import { chooseTheme, THEME_NAMES, type ThemeId } from '../src/lib/core/themes';
import { parseSchedule } from './lib/day';
import { readJson, THEMES_FILE, writeJson } from './lib/files';

const [theme = '', monthArg] = process.argv.slice(2);
const today = todayKey();
const month = monthArg || addMonths(monthOf(today), 1);
if (!isMonthKey(month)) throw new Error(`Mois invalide : ${month}`);

try {
  const schedule = chooseTheme(parseSchedule(readJson(THEMES_FILE, {})), month, theme, today);
  writeJson(THEMES_FILE, schedule);
  console.log(`✅ ${month} : ${THEME_NAMES[theme as ThemeId]}`);
} catch (error) {
  console.error(`❌ Refusé : ${(error as Error).message}`);
  process.exit(1);
}

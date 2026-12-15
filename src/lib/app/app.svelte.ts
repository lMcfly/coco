/**
 * État central de l'app (Svelte 5, runes). Seul endroit qui relie stockage, données et écrans.
 */
import { monthOf, todayKey, type DateKey, type MonthKey } from '../core/dates';
import type { Chest } from '../core/chests';
import { themeOf, type ThemeId, type ThemeSchedule } from '../core/themes';
import { recapToShow } from '../core/archive';
import { fetchSchedule } from '../data/questions';
import {
  emptyProgress,
  loadProgress,
  saveProgress,
  type LoadIssue,
  type Progress,
} from '../storage/progress';

export type Screen =
  | { name: 'onboarding' }
  | { name: 'home' }
  | { name: 'quiz'; date: DateKey; repair: boolean }
  | {
      name: 'result';
      date: DateKey;
      score: number;
      total: number;
      repair: boolean;
      repaired: boolean;
      chest: Chest | null;
    }
  | { name: 'settings' }
  | { name: 'archive' }
  | { name: 'month'; month: MonthKey }
  | { name: 'recap'; month: MonthKey };

const MINUTE_MS = 60_000;

class AppState {
  progress = $state<Progress>(emptyProgress());
  loadIssue = $state<LoadIssue | null>(null);
  saveFailed = $state(false);
  schedule = $state<ThemeSchedule>({});
  now = $state(new Date());
  screen = $state<Screen>({ name: 'home' });

  today = $derived(todayKey(this.now));
  month = $derived(monthOf(this.today));
  theme = $derived<ThemeId | null>(themeOf(this.schedule, this.month) ?? null);

  /** Démarrage : progression locale, calendrier des thèmes, horloge (minuit, 8h30). */
  init(): void {
    const { progress, issue } = loadProgress(localStorage);
    this.progress = progress;
    this.loadIssue = issue;
    this.screen = this.startScreen();
    void fetchSchedule().then((s) => (this.schedule = s));
    setInterval(() => (this.now = new Date()), MINUTE_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.now = new Date();
    });
  }

  private startScreen(): Screen {
    if (!this.progress.player) return { name: 'onboarding' };
    const recap = recapToShow(this.progress.days, this.today, this.progress.recapsSeen);
    return recap ? { name: 'recap', month: recap } : { name: 'home' };
  }

  /** Modifie la progression et l'enregistre aussitôt. */
  update(change: (p: Progress) => Progress): void {
    const next = change(this.progress);
    this.progress = next;
    if (this.loadIssue === 'newer-version') return; // jamais écraser une version plus récente
    this.saveFailed = !saveProgress(localStorage, $state.snapshot(next) as Progress);
  }

  go(screen: Screen): void {
    this.screen = screen;
  }

  themeFor(month: MonthKey): ThemeId | null {
    return themeOf(this.schedule, month) ?? null;
  }
}

export const app = new AppState();

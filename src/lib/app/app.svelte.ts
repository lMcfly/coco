/**
 * État central de l'app (Svelte 5, runes). Seul endroit qui relie stockage, données et écrans.
 */
import { clearAllProgress } from '../storage/rescue';
import { monthOf, todayKey, type DateKey, type MonthKey } from '../core/dates';
import type { Chest } from '../core/chests';
import type { ReviewItem } from '../core/quiz';
import { findBackupCode, importBackup, MOVE_ANCHOR } from '../storage/backup';
import { themeOf, type ThemeId, type ThemeSchedule } from '../core/themes';
import { recapToShow } from '../core/archive';
import { fetchSchedule } from '../data/questions';
import { navigate } from '../ui/view-transition';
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
      /** Juste / faux pour chaque question (bilan en mini-pièces). */
      answers?: boolean[];
      /** Relecture : ma réponse, la bonne, l'explication. */
      review?: ReviewItem[];
    }
  | { name: 'settings' }
  | { name: 'archive' }
  | { name: 'month'; month: MonthKey }
  | { name: 'recap'; month: MonthKey }
  | { name: 'revision' }
  | { name: 'notebook' }
  | { name: 'stats' }
  | { name: 'achievements' }
  | { name: 'ranking' }
  | { name: 'bonus' };

const MINUTE_MS = 60_000;

class AppState {
  progress = $state<Progress>(emptyProgress());
  loadIssue = $state<LoadIssue | null>(null);
  saveFailed = $state(false);
  schedule = $state<ThemeSchedule>({});
  now = $state(new Date());
  screen = $state<Screen>({ name: 'home' });
  /** Pièce à fêter sur la route au retour d'un quiz gagné (date), puis remise à null. */
  celebrate = $state<string | null>(null);

  today = $derived(todayKey(this.now));
  month = $derived(monthOf(this.today));
  theme = $derived<ThemeId | null>(themeOf(this.schedule, this.month) ?? null);

  /** Démarrage : progression locale, calendrier des thèmes, horloge (minuit, 8h30). */
  init(): void {
    const { progress, issue } = loadProgress(localStorage);
    this.progress = progress;
    this.loadIssue = issue;
    this.adoptMoveLink();
    this.screen = this.startScreen();
    this.openShortcut();
    void fetchSchedule().then((s) => (this.schedule = s));
    setInterval(() => this.tick(), MINUTE_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.tick();
    });
    window.addEventListener('online', () => this.tick());
  }

  /**
   * Lien de déménagement (`#sauvegarde=COCO1.…`, nouvelle icône sur iPhone) : reprend la
   * progression si ce navigateur n'en a pas encore, puis efface l'ancre de l'adresse.
   */
  private adoptMoveLink(): void {
    if (!location.hash.includes(MOVE_ANCHOR)) return;
    const code = findBackupCode(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    if (!code || this.progress.player) return;
    try {
      this.restore(importBackup(code));
    } catch {
      // Lien abîmé : on démarre normalement (récupération possible depuis l'accueil).
    }
  }

  /**
   * Raccourci de l'icône (appui long, Android) : `?ouvrir=classement` ouvre l'écran voulu,
   * puis l'adresse redevient propre.
   */
  private openShortcut(): void {
    const target = new URLSearchParams(location.search).get('ouvrir');
    if (!target) return;
    history.replaceState(null, '', location.pathname + location.hash);
    const screens: Record<string, Screen> = {
      classement: { name: 'ranking' },
      revision: { name: 'revision' },
      stats: { name: 'stats' },
    };
    const screen = screens[target];
    if (screen && this.progress.player && this.screen.name === 'home') this.screen = screen;
  }

  /** Avance l'horloge ; au changement de mois, montre le récap si l'accueil est affiché. */
  private tick(): void {
    this.now = new Date();
    if (this.screen.name === 'home' && this.progress.player) this.screen = this.startScreen();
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

  /** Remplace toute la progression (sauvegarde importée) ; false si l'écriture échoue. */
  restore(progress: Progress): boolean {
    this.loadIssue = null; // import volontaire : il remplace aussi une version plus récente
    this.update(() => progress);
    return !this.saveFailed;
  }

  /** Efface toute la progression de ce téléphone et revient au premier écran. */
  reset(): void {
    clearAllProgress(localStorage);
    this.progress = emptyProgress();
    this.loadIssue = null;
    this.saveFailed = false;
    this.screen = { name: 'onboarding' };
  }

  go(screen: Screen): void {
    navigate(this.screen.name, screen.name, () => (this.screen = screen));
  }

  themeFor(month: MonthKey): ThemeId | null {
    return themeOf(this.schedule, month) ?? null;
  }
}

export const app = new AppState();

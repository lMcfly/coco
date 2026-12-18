/** Succès à débloquer, calculés depuis les statistiques (aucun stockage dédié). Pur. */
import type { Stats } from './stats';

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  hint: string;
  /** Avancement 0–1 (1 = débloqué). */
  progress: (s: Stats, extra: AchievementExtra) => number;
}

export interface AchievementExtra {
  chests: number;
  /** Mois terminés en tête du classement entre amis. */
  champion?: number;
  /** Record du mode survie. */
  survival?: number;
}

const ratio = (value: number, goal: number) => Math.min(value / goal, 1);
const maxWonInMonth = (s: Stats) => Math.max(0, ...s.months.map((m) => m.won));

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'first',
    icon: '🪙',
    title: 'Première pièce',
    hint: 'Joue ton premier quiz',
    progress: (s) => ratio(s.days, 1),
  },
  {
    id: 'streak-7',
    icon: '🔥',
    title: 'Semaine en feu',
    hint: '7 jours gagnés d’affilée',
    progress: (s) => ratio(s.bestStreak, 7),
  },
  {
    id: 'streak-30',
    icon: '☄️',
    title: 'Inarrêtable',
    hint: '30 jours gagnés d’affilée',
    progress: (s) => ratio(s.bestStreak, 30),
  },
  {
    id: 'perfect-1',
    icon: '⭐',
    title: 'Sans faute',
    hint: 'Un 5/5',
    progress: (s) => ratio(s.perfect, 1),
  },
  {
    id: 'perfect-10',
    icon: '🌟',
    title: 'Cerveau d’or',
    hint: '10 fois 5/5',
    progress: (s) => ratio(s.perfect, 10),
  },
  {
    id: 'month-20',
    icon: '🏆',
    title: 'Mois en or',
    hint: '20 pièces gagnées dans un mois',
    progress: (s) => ratio(maxWonInMonth(s), 20),
  },
  {
    id: 'chests-4',
    icon: '🧰',
    title: 'Chasseur de trésors',
    hint: 'Ouvre 4 coffres',
    progress: (_s, e) => ratio(e.chests, 4),
  },
  {
    id: 'repair',
    icon: '🔧',
    title: 'Bricoleur',
    hint: 'Répare une pièce',
    progress: (s) => ratio(s.repaired, 1),
  },
  {
    id: 'bonus-5',
    icon: '💎',
    title: 'Éclats du dimanche',
    hint: '5 questions bonus réussies',
    progress: (s) => ratio(s.bonus, 5),
  },
  {
    id: 'themes-3',
    icon: '🧭',
    title: 'Explorateur',
    hint: 'Joue dans 3 thèmes différents',
    progress: (s) => ratio(s.themes.length, 3),
  },
  {
    id: 'days-100',
    icon: '💯',
    title: 'Centenaire',
    hint: '100 quiz joués',
    progress: (s) => ratio(s.days, 100),
  },
  {
    id: 'champion',
    icon: '👑',
    title: 'Champion du mois',
    hint: 'Finis un mois en tête du classement',
    progress: (_s, e) => ratio(e.champion ?? 0, 1),
  },
  {
    id: 'survivor',
    icon: '❤️‍🔥',
    title: 'Survivant',
    hint: '10 d’affilée en mode survie',
    progress: (_s, e) => ratio(e.survival ?? 0, 10),
  },
];

export function unlockedIds(stats: Stats, extra: AchievementExtra): string[] {
  return ACHIEVEMENTS.filter((a) => a.progress(stats, extra) >= 1).map((a) => a.id);
}

/** Succès débloqués depuis la dernière visite (à fêter). */
export function newlyUnlocked(unlocked: readonly string[], seen: readonly string[]): string[] {
  return unlocked.filter((id) => !seen.includes(id));
}

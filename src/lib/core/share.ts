/**
 * Défi entre joueurs, sans serveur : un message à partager (façon carte de score) avec la
 * série de pièces gagnées/perdues, sans dévoiler les réponses. Pur.
 */
export const APP_URL = 'https://lmcfly.github.io/coco/';

export type ShareInput = {
  name: string | null;
  /** Date lisible, ex. « jeudi 18 décembre ». */
  dateLabel: string;
  theme: string | null;
  score: number;
  total: number;
  answers: boolean[];
  /** Carte de classement (`COCO-R1.…`), lue par l'app de l'ami. */
  rank?: string;
};

/** 🟡 bonne réponse, ⚫ mauvaise ; complété en ⚪ si la série est incomplète. */
export function answerTrail(answers: boolean[], total: number): string {
  const marks: string[] = answers.slice(0, total).map((ok) => (ok ? '🟡' : '⚫'));
  while (marks.length < total) marks.push('⚪');
  return marks.join('');
}

/** Petite phrase de défi selon le score. */
export function challengeLine(score: number, total: number): string {
  if (score === total) return 'Sans faute ! Fais aussi bien 😏';
  if (score >= total - 1) return 'Presque parfait… à toi de jouer !';
  if (score * 2 > total) return 'Tu fais mieux ? À toi de jouer !';
  return 'Journée difficile… venge-moi !';
}

export function shareText(input: ShareInput): string {
  const who = input.name ? `${input.name} sur Coco` : 'Coco';
  const theme = input.theme ? ` · ${input.theme}` : '';
  return [
    `🪙 ${who} — ${input.dateLabel}${theme}`,
    `${answerTrail(input.answers, input.total)} ${input.score}/${input.total}`,
    challengeLine(input.score, input.total),
    ...(input.rank ? [`🏆 Classement : ${input.rank}`] : []),
    APP_URL,
  ].join('\n');
}

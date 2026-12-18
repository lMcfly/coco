/** Carte de score 1080×1080 (PNG) dessinée sur un canvas, aux couleurs du thème. */
import { challengeLine, type ShareInput } from '../../core/share';

const SIZE = 1080;

function cssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/** Pièce 2,5D : tranche, face en dégradé, reflet ; terne si perdue. */
function drawCoin(g: CanvasRenderingContext2D, x: number, y: number, r: number, won: boolean) {
  const [light, mid, dark] = won
    ? ['#fff1a8', '#f5c542', '#b7791f']
    : ['#9aa3ad', '#6b7480', '#3d444d'];
  g.fillStyle = dark;
  g.beginPath();
  g.ellipse(x, y + r * 0.16, r, r, 0, 0, Math.PI * 2);
  g.fill();
  const face = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  face.addColorStop(0, light);
  face.addColorStop(0.55, mid);
  face.addColorStop(1, dark);
  g.fillStyle = face;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = r * 0.08;
  g.beginPath();
  g.arc(x, y, r * 0.72, Math.PI * 1.1, Math.PI * 1.6);
  g.stroke();
}

function text(g: CanvasRenderingContext2D, value: string, y: number, font: string, color: string) {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = 'center';
  g.fillText(value, SIZE / 2, y, SIZE - 120);
}

export function drawCard(input: ShareInput): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d');
  if (!g) return Promise.resolve(null);
  const bg = cssVar('--c-bg', '#fff8e7');
  const ink = cssVar('--c-text', '#2e2214');
  const soft = cssVar('--c-text-soft', '#6b5843');
  const accent = cssVar('--c-accent', '#9a5a00');
  const font = 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif';

  g.fillStyle = bg;
  g.fillRect(0, 0, SIZE, SIZE);
  const glow = g.createRadialGradient(SIZE / 2, 470, 40, SIZE / 2, 470, 620);
  glow.addColorStop(0, 'rgba(245,197,66,0.35)');
  glow.addColorStop(1, 'rgba(245,197,66,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, SIZE, SIZE);

  text(g, '🪙 Coco', 130, `800 64px ${font}`, accent);
  text(
    g,
    [input.dateLabel, input.theme].filter(Boolean).join(' · '),
    205,
    `600 40px ${font}`,
    soft,
  );
  text(g, `${input.score}/${input.total}`, 500, `900 230px ${font}`, ink);

  const r = 62;
  const gap = 34;
  const width = input.total * 2 * r + (input.total - 1) * gap;
  for (let i = 0; i < input.total; i += 1) {
    drawCoin(g, (SIZE - width) / 2 + r + i * (2 * r + gap), 680, r, input.answers[i] === true);
  }

  if (input.name) text(g, `Défi de ${input.name}`, 870, `800 52px ${font}`, ink);
  text(
    g,
    challengeLine(input.score, input.total),
    input.name ? 940 : 900,
    `600 42px ${font}`,
    soft,
  );
  text(g, 'lmcfly.github.io/coco', 1030, `600 30px ${font}`, accent);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

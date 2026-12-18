<script lang="ts">
  import { toast } from '../toast/toasts.svelte';
  import { app } from '../../app/app.svelte';
  import { shareText, type ShareInput } from '../../core/share';
  import { encodeRank, rankCardOf } from '../../core/ranking';
  import { THEME_NAMES } from '../../core/themes';
  import Button from '../common/Button.svelte';
  import { longDate } from '../format';
  import { drawCard } from './card';

  let {
    date,
    score,
    total,
    answers,
  }: { date: string; score: number; total: number; answers: boolean[] } = $props();

  let busy = $state(false);

  function input(): ShareInput {
    const name = app.progress.player?.name ?? null;
    return {
      name,
      ...(name ? { rank: encodeRank(rankCardOf(name, app.progress.days, app.today)) } : {}),
      dateLabel: longDate(date),
      theme: app.theme ? THEME_NAMES[app.theme] : null,
      score,
      total,
      answers,
    };
  }

  /** Partage natif avec la carte en image, sinon le texte seul, sinon copie. */
  async function share() {
    if (busy) return;
    busy = true;
    const data = input();
    const text = shareText(data);
    try {
      const blob = await drawCard(data);
      const file = blob ? new File([blob], `coco-${date}.png`, { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
      } else if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        void toast('Défi copié : colle-le dans un message !', { kind: 'success', icon: '📋' });
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError')
        void toast('Partage impossible ici.', { kind: 'error' });
    } finally {
      busy = false;
    }
  }
</script>

<Button variant="soft" onclick={share} disabled={busy}>Défier un ami 🪙</Button>

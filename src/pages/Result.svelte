<script lang="ts">
  import { play } from '../lib/ui/sound/sound';
  import { onMount } from 'svelte';
  import { scale } from 'svelte/transition';
  import { app } from '../lib/app/app.svelte';
  import type { Chest as ChestData } from '../lib/core/chests';
  import { dayOfMonth } from '../lib/core/dates';
  import { isWinningScore, type ReviewItem } from '../lib/core/quiz';
  import { markChestSeen } from '../lib/storage/progress';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Confetti from '../lib/ui/common/Confetti.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import type { Emotion } from '../lib/ui/coco/types';
  import { DUR, haptic, ms } from '../lib/ui/motion';
  import Chest from '../lib/ui/road/Chest.svelte';
  import Coin from '../lib/ui/road/Coin.svelte';
  import CoinTrack from '../lib/ui/quiz/CoinTrack.svelte';
  import ShareScore from '../lib/ui/share/ShareScore.svelte';
  import ReviewSheet from '../lib/ui/quiz/ReviewSheet.svelte';
  import Overtake from '../lib/ui/share/Overtake.svelte';

  let {
    date,
    score,
    total,
    repair,
    repaired,
    chest,
    answers = [],
    review = [],
  }: {
    date: string;
    score: number;
    total: number;
    repair: boolean;
    repaired: boolean;
    chest: ChestData | null;
    answers?: boolean[];
    review?: ReviewItem[];
  } = $props();

  let reviewing = $state(false);

  const won = $derived(isWinningScore(score));
  const perfect = $derived(score === total);
  const emotion = $derived<Emotion>(perfect ? 'very-happy' : won ? 'happy' : 'sad');
  const phrase = $derived(
    repair
      ? repaired
        ? pickPhrase('repaired', date)
        : pickPhrase('low', date)
      : pickPhrase(perfect ? 'perfect' : won ? 'good' : 'low', date),
  );
  const finalCoin = $derived({
    date,
    day: dayOfMonth(date),
    status: won ? ('won' as const) : ('failed' as const),
    repaired,
    repairable: false,
  });

  function backToRoad() {
    app.celebrate = won || repaired ? date : null;
    app.go({ name: 'home' });
  }

  // Le score défile de 0 à sa valeur (400 ms), en même temps que son apparition.
  let shown = $state(0);
  onMount(() => {
    const duration = ms(DUR.slow);
    if (!duration) return void (shown = score);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / duration);
      shown = Math.round(score * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  });

  let revealed = $state(false);
  onMount(() => {
    if (chest) app.update((p) => markChestSeen(p, chest.id));
    const t = setTimeout(
      () => {
        revealed = true;
        haptic(won ? [20, 60, 20] : 40);
        play(won ? 'win' : 'lose');
      },
      ms(700) || 1,
    );
    return () => clearTimeout(t);
  });
</script>

{#if revealed && (perfect || chest || repaired)}<Confetti />{/if}

<div class="page">
  <div class="scroll">
    <main>
      <p class="score" in:scale={{ start: 0.5, duration: ms(DUR.slow) }}>
        <strong>{shown}</strong><span>/{total}</span>
        <small>bonnes réponses</small>
      </p>

      <div class="stage" class:won={revealed && won}>
        <div class="coin" class:drop={revealed && !won}>
          <Coin
            coin={revealed ? finalCoin : { ...finalCoin, status: 'today', repaired: false }}
            celebrate={revealed && won}
          />
        </div>
        <span class="vt-coco"><Coco {emotion} theme={app.theme} size={140} /></span>
      </div>

      {#if answers.length}<CoinTrack results={answers} size={26} stagger />{/if}

      <Bubble text={phrase} />

      {#if repair && !repaired}
        <p class="soft">Tu peux retenter la réparation tant que le délai n’est pas passé.</p>
      {/if}

      {#if chest}
        <div class="chest" in:scale={{ start: 0.4, delay: ms(900), duration: ms(DUR.slow) }}>
          <Chest {chest} />
          <p>
            <strong>{pickPhrase('chest', chest.id)}</strong><br />Coffre de la semaine {chest.week} ouvert.
          </p>
        </div>
      {/if}

      {#if revealed && !repair}<Overtake {date} />{/if}

      <div class="actions">
        {#if review.length}
          <Button variant="ghost" onclick={() => (reviewing = true)}>Revoir mes réponses</Button>
        {/if}
        {#if answers.length}<ShareScore {date} {score} {total} {answers} />{/if}
      </div>
    </main>
  </div>
  <ActionBar onback={backToRoad}>
    <Button size="lg" onclick={backToRoad}>Retour à la route</Button>
  </ActionBar>
</div>

{#if reviewing}<ReviewSheet items={review} onclose={() => (reviewing = false)} />{/if}

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: 1fr auto;
  }
  .actions {
    display: grid;
    gap: var(--sp-2);
    justify-items: center;
  }
  main {
    min-height: 100%;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-4);
    padding: var(--sp-5) var(--sp-4);
    text-align: center;
  }
  .score {
    margin: 0;
    font-family: var(--font-num);
    line-height: 1;
  }
  .score strong {
    font-size: 4.5rem;
  }
  .score span {
    font-size: var(--fs-xl);
    color: var(--c-text-soft);
  }
  .stage {
    display: flex;
    align-items: flex-end;
    gap: var(--sp-3);
  }
  .score small {
    display: block;
    margin-top: var(--sp-1);
    color: var(--c-text-soft);
    font-family: var(--font-ui);
    font-size: var(--fs-sm);
  }
  .stage {
    position: relative;
  }
  /* Halo doré, discret, derrière la pièce gagnée. */
  .stage::before {
    content: '';
    position: absolute;
    left: 18%;
    top: 50%;
    width: 220px;
    height: 220px;
    translate: -50% -50%;
    border-radius: 50%;
    background: radial-gradient(circle, rgb(255 214 80 / 45%), transparent 65%);
    opacity: 0;
    transition: opacity var(--dur-slow) var(--ease-out);
    pointer-events: none;
  }
  .stage.won::before {
    opacity: 1;
  }
  .coin {
    position: relative;
    transform: scale(1.3);
    transform-origin: 50% 100%;
    margin: 0 var(--sp-3) 0 var(--sp-2);
  }
  .coin.drop {
    animation: drop 0.6s var(--ease-bounce);
  }
  .chest {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-3) var(--sp-4);
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    box-shadow: var(--shadow-md);
    text-align: left;
  }
  .chest p,
  .soft {
    margin: 0;
  }
  .soft {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  @keyframes drop {
    0% {
      transform: scale(1.3) translateY(-20px);
    }
    100% {
      transform: scale(1.3) translateY(0);
    }
  }
</style>

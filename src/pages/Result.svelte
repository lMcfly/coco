<script lang="ts">
  import { onMount } from 'svelte';
  import { scale } from 'svelte/transition';
  import { app } from '../lib/app/app.svelte';
  import type { Chest as ChestData } from '../lib/core/chests';
  import { dayOfMonth } from '../lib/core/dates';
  import { isWinningScore } from '../lib/core/quiz';
  import { markChestSeen } from '../lib/storage/progress';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Confetti from '../lib/ui/common/Confetti.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import type { Emotion } from '../lib/ui/coco/types';
  import { DUR, haptic, ms } from '../lib/ui/motion';
  import Chest from '../lib/ui/road/Chest.svelte';
  import Coin from '../lib/ui/road/Coin.svelte';

  let {
    date,
    score,
    total,
    repair,
    repaired,
    chest,
  }: {
    date: string;
    score: number;
    total: number;
    repair: boolean;
    repaired: boolean;
    chest: ChestData | null;
  } = $props();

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
      },
      ms(700) || 1,
    );
    return () => clearTimeout(t);
  });
</script>

{#if revealed && (perfect || chest || repaired)}<Confetti />{/if}

<div class="scroll">
  <main>
    <p class="score" in:scale={{ start: 0.5, duration: ms(DUR.slow) }}>
      <strong>{shown}</strong><span>/{total}</span>
    </p>

    <div class="stage">
      <div class="coin" class:flip={revealed} class:crack={revealed && !won}>
        <Coin
          bare
          coin={revealed ? finalCoin : { ...finalCoin, status: 'today', repaired: false }}
        />
      </div>
      <Coco {emotion} theme={app.theme} size={150} />
    </div>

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

    <Button size="lg" onclick={backToRoad}>Retour à la route</Button>
  </main>
</div>

<style>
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
  .coin {
    transform: scale(1.3);
    transition: transform var(--dur-slow) var(--ease-bounce);
  }
  .coin.flip {
    animation: flip 0.7s var(--ease-out);
  }
  .coin.crack {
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
  @keyframes flip {
    0% {
      transform: scale(1.3) rotateY(0);
    }
    60% {
      transform: scale(1.5) rotateY(540deg);
    }
    100% {
      transform: scale(1.3) rotateY(720deg);
    }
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

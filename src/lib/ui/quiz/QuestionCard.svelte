<script lang="ts">
  import { fly } from 'svelte/transition';
  import type { Question } from '../../schema/question';
  import { DUR, haptic, ms } from '../motion';

  let {
    question,
    picked,
    onpick,
    number,
    total,
    hidden = [],
  }: {
    question: Question;
    picked: number | null;
    onpick: (choice: number) => void;
    number: number;
    total: number;
    /** Réponses écartées par le joker 50/50. */
    hidden?: readonly number[];
  } = $props();

  let showTranslation = $state(false);
  const LETTERS = ['A', 'B', 'C', 'D'];

  function pick(i: number) {
    if (picked !== null || hidden.includes(i)) return;
    haptic(i === question.answer ? 15 : [30, 40, 30]);
    onpick(i);
  }

  function stateOf(i: number): string {
    if (picked === null) return hidden.includes(i) ? 'gone' : '';
    if (i === question.answer) return 'right';
    if (i === picked) return 'wrong';
    return 'dim';
  }
</script>

<section class="card" in:fly={{ x: 60, duration: ms(DUR.slow) }}>
  <div class="qbox">
    <span class="chip">Question {number} / {total}</span>
    <h2 lang={question.translation ? 'en' : 'fr'}>{question.question}</h2>
    {#if question.translation}
      <button class="translate" onclick={() => (showTranslation = !showTranslation)}>
        {showTranslation ? 'Masquer la traduction' : 'Traduire'}
      </button>
      {#if showTranslation}
        <p class="translation" lang="fr">{question.translation}</p>
      {/if}
    {/if}
  </div>

  <ol class="choices">
    {#each question.choices as choice, i (i)}
      <li style:--i={i}>
        <button
          class="choice {stateOf(i)}"
          disabled={picked !== null || hidden.includes(i)}
          aria-pressed={picked === i}
          onclick={() => pick(i)}
        >
          <span class="letter" aria-hidden="true">
            {stateOf(i) === 'right' ? '✓' : stateOf(i) === 'wrong' ? '✕' : LETTERS[i]}
          </span>
          <span class="label" lang={question.translation ? 'en' : 'fr'}>{choice}</span>
        </button>
      </li>
    {/each}
  </ol>
</section>

<style>
  .card {
    display: grid;
    gap: var(--sp-4);
  }
  /* Carte question en relief, avec un liseré du thème en haut. */
  .qbox {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--sp-3);
    padding: var(--sp-5) var(--sp-4);
    border-radius: var(--radius-lg);
    background: var(--surface-raised);
    text-align: center;
    overflow: hidden;
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      0 6px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%),
      var(--shadow-md);
  }
  .qbox::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 6px;
    background: linear-gradient(90deg, var(--c-accent), var(--c-decor));
  }
  .chip {
    padding: 2px var(--sp-3);
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-decor) 18%, transparent);
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  h2 {
    margin: 0;
    font-size: clamp(1.3rem, 5.4vw, var(--fs-xl));
    line-height: var(--lh-tight);
    text-wrap: balance;
  }
  .translate {
    min-height: 36px;
    border: 0;
    padding: 0 var(--sp-4);
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
    color: var(--c-text);
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  .translation {
    margin: 0;
    color: var(--c-text-soft);
    font-style: italic;
  }
  .choices {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-3);
  }
  .choice {
    position: relative;
    width: 100%;
    display: grid;
    place-items: center;
    min-height: 60px;
    padding: var(--sp-2) 56px;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    color: var(--c-text);
    text-align: center;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      0 5px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%),
      0 8px 14px rgb(0 0 0 / 10%);
    transition:
      transform var(--dur-fast) var(--ease-out),
      background var(--dur-base),
      opacity var(--dur-base),
      box-shadow var(--dur-base);
  }
  /* Bouton en relief : on l'enfonce vraiment (la tranche disparaît). */
  .choice:active:not(:disabled) {
    transform: translateY(4px);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      0 1px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%);
  }
  .letter {
    position: absolute;
    left: var(--sp-3);
    top: 50%;
    translate: 0 -50%;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--c-decor-soft);
    color: var(--c-text);
    font-size: var(--fs-sm);
    transition: background var(--dur-base);
  }
  .label {
    text-wrap: balance;
  }
  /* Les réponses arrivent l'une après l'autre (60 ms d'écart). */
  .choices li {
    animation: rise var(--dur-slow) var(--ease-out) both;
    animation-delay: calc(120ms + var(--i) * 60ms);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .choices li {
      animation: none;
    }
  }
  .right {
    background: color-mix(in srgb, var(--c-success) 16%, var(--c-surface));
    box-shadow:
      0 0 0 2px var(--c-success),
      0 6px 18px color-mix(in srgb, var(--c-success) 30%, transparent);
    animation: pop var(--dur-slow) var(--ease-bounce);
  }
  .wrong {
    background: color-mix(in srgb, var(--c-error) 14%, var(--c-surface));
    box-shadow: 0 0 0 2px var(--c-error);
    animation: shake var(--dur-slow) var(--ease-out);
  }
  .right .letter {
    background: var(--c-success);
    color: #fff;
  }
  .wrong .letter {
    background: var(--c-error);
    color: #fff;
  }
  .dim {
    opacity: 0.45;
  }
  /* Écartée par le joker : la réponse s'efface et se barre. */
  .gone {
    opacity: 0.3;
    transform: scale(0.96);
  }
  .gone .label {
    text-decoration: line-through;
  }
  .choice:disabled {
    cursor: default;
  }
  @keyframes pop {
    50% {
      transform: scale(1.04);
    }
  }
  @keyframes shake {
    25% {
      transform: translateX(-6px);
    }
    75% {
      transform: translateX(6px);
    }
  }
</style>

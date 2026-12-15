<script lang="ts">
  import { fly } from 'svelte/transition';
  import type { Question } from '../../schema/question';
  import { DUR, haptic, ms } from '../motion';

  let {
    question,
    picked,
    onpick,
  }: { question: Question; picked: number | null; onpick: (choice: number) => void } = $props();

  let showTranslation = $state(false);
  const LETTERS = ['A', 'B', 'C', 'D'];

  function pick(i: number) {
    if (picked !== null) return;
    haptic(i === question.answer ? 15 : [30, 40, 30]);
    onpick(i);
  }

  function stateOf(i: number): string {
    if (picked === null) return '';
    if (i === question.answer) return 'right';
    if (i === picked) return 'wrong';
    return 'dim';
  }
</script>

<section class="card" in:fly={{ x: 60, duration: ms(DUR.slow) }}>
  <h2 lang={question.translation ? 'en' : 'fr'}>{question.question}</h2>
  {#if question.translation}
    <button class="translate" onclick={() => (showTranslation = !showTranslation)}>
      {showTranslation ? 'Masquer la traduction' : 'Traduire'}
    </button>
    {#if showTranslation}
      <p class="translation" lang="fr">{question.translation}</p>
    {/if}
  {/if}

  <ol class="choices">
    {#each question.choices as choice, i (i)}
      <li>
        <button
          class="choice {stateOf(i)}"
          disabled={picked !== null}
          aria-pressed={picked === i}
          onclick={() => pick(i)}
        >
          <span class="letter" aria-hidden="true">{LETTERS[i]}</span>
          <span lang={question.translation ? 'en' : 'fr'}>{choice}</span>
        </button>
      </li>
    {/each}
  </ol>
</section>

<style>
  .card {
    display: grid;
    gap: var(--sp-3);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-xl);
    line-height: var(--lh-tight);
  }
  .translate {
    justify-self: start;
    border: 0;
    padding: 0 var(--sp-3);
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
    gap: var(--sp-2);
  }
  .choice {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: 58px;
    padding: var(--sp-2) var(--sp-3);
    border: 2px solid transparent;
    border-radius: var(--radius-md);
    background: var(--c-surface);
    color: var(--c-text);
    text-align: left;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    box-shadow:
      0 3px 0 var(--c-decor-soft),
      var(--shadow-sm);
    transition:
      transform var(--dur-fast) var(--ease-out),
      background var(--dur-base),
      opacity var(--dur-base),
      border-color var(--dur-base);
  }
  .choice:active:not(:disabled) {
    transform: translateY(2px) scale(0.99);
  }
  .letter {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--c-decor-soft);
    font-size: var(--fs-sm);
  }
  .right {
    background: var(--c-success-bg);
    border-color: var(--c-success);
    color: var(--c-success);
    animation: pop var(--dur-slow) var(--ease-bounce);
  }
  .wrong {
    background: var(--c-error-bg);
    border-color: var(--c-error);
    color: var(--c-error);
    animation: shake var(--dur-slow) var(--ease-out);
  }
  .dim {
    opacity: 0.5;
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

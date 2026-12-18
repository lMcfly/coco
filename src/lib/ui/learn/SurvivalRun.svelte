<script lang="ts">
  // Partie de survie : les questions s'enchaînent ; une erreur (ou quitter) termine la partie.
  import { app } from '../../app/app.svelte';
  import type { Question } from '../../schema/question';
  import Button from '../common/Button.svelte';
  import Coco from '../coco/Coco.svelte';
  import { pickPhrase } from '../coco/phrases';
  import QuestionCard from '../quiz/QuestionCard.svelte';
  import Reveal from '../quiz/Reveal.svelte';
  import { play, playCorrect } from '../sound/sound';

  let { deck, best, onend }: { deck: Question[]; best: number; onend: (score: number) => void } =
    $props();

  let index = $state(0);
  let picked = $state<number | null>(null);
  let score = $state(0);
  const current = $derived(deck[index]);
  const correct = $derived(current !== undefined && picked === current.answer);
  const last = $derived(index === deck.length - 1);

  function onpick(choice: number) {
    if (!current || picked !== null) return;
    picked = choice;
    if (choice === current.answer) {
      score += 1;
      playCorrect(score);
    } else play('wrong');
  }

  function next() {
    if (!correct || last) return onend(score);
    index += 1;
    picked = null;
  }
</script>

<div class="run">
  <header>
    <Button variant="ghost" label="Arrêter la partie" onclick={() => onend(score)}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d="M6 6l12 12M18 6L6 18"
          stroke="currentColor"
          stroke-width="2.8"
          stroke-linecap="round"
        />
      </svg>
    </Button>
    <span class="life" class:lost={picked !== null && !correct} aria-label="Une vie">❤️</span>
    <span class="count" aria-live="polite">
      {#key score}<strong class="pop">{score}</strong>{/key}
      <small>{score > best && best > 0 ? 'record battu !' : `record ${best}`}</small>
    </span>
  </header>
  <div class="scroll body">
    {#if current}
      <div class="peek" aria-hidden="true">
        <span class="vt-coco"><Coco emotion="thinking" theme={app.theme} size={64} /></span>
      </div>
      {#key index}
        <QuestionCard question={current} {picked} {onpick} number={index + 1} total={deck.length} />
      {/key}
    {/if}
  </div>
  {#if picked !== null && current}
    <Reveal
      question={current}
      {correct}
      phrase={correct
        ? pickPhrase('correct', `survie-${app.today}-${index}`)
        : 'Une seule vie… et elle vient de filer. Reviens demain pour ta revanche !'}
      theme={app.theme}
      isLast={!correct || last}
      onnext={next}
    />
  {/if}
</div>

<style>
  .run {
    position: relative;
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4) var(--sp-2) var(--sp-1);
  }
  .life {
    font-size: 1.5rem;
    transition:
      transform var(--dur-base),
      filter var(--dur-base);
  }
  .life.lost {
    filter: grayscale(1);
    transform: scale(0.8) rotate(-12deg);
  }
  .count {
    margin-left: auto;
    display: grid;
    justify-items: end;
    line-height: 1.1;
  }
  .count strong {
    font-size: var(--fs-xl);
    color: var(--c-accent);
  }
  .count small {
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
  }
  .pop {
    animation: pop var(--dur-slow) var(--ease-bounce);
  }
  @keyframes pop {
    50% {
      transform: scale(1.35);
    }
  }
  .body {
    position: relative;
    padding: var(--sp-3) var(--sp-4) var(--sp-5);
  }
  .peek {
    display: grid;
    justify-items: center;
    margin-bottom: calc(var(--sp-3) * -1);
    position: relative;
    z-index: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .pop {
      animation: none;
    }
  }
</style>

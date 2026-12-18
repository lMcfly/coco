<script lang="ts">
  // Bas de l'accueil, à portée de pouce : Coco qui parle, puis menu (gauche),
  // action du jour (centre) et mode survie (droite) s'il est jouable.
  import { app } from '../../app/app.svelte';
  import { QUESTIONS_HOUR, QUESTIONS_MINUTE } from '../../app/config';
  import { minutesUntilParis, waitLabel } from '../../core/dates';
  import { canPlaySurvival } from '../../core/survival';
  import { loadPrefs } from '../../storage/prefs';
  import Bubble from '../common/Bubble.svelte';
  import Button from '../common/Button.svelte';
  import { haptic } from '../motion';

  type TodayState = 'loading' | 'ready' | 'sleeping' | 'late' | 'offline' | 'done';
  let {
    state,
    bonusOpen,
    phrase,
    onstart,
    onmenu,
  }: {
    state: TodayState;
    bonusOpen: boolean;
    phrase: string;
    onstart: () => void;
    onmenu: () => void;
  } = $props();

  // Survie jouable : au moins 2 quiz joués (≈ 10 questions) et pas encore jouée aujourd'hui.
  const survival = $derived(
    Object.keys(app.progress.days).length >= 2 &&
      canPlaySurvival(loadPrefs(localStorage).survival, app.today),
  );
  const survivalMain = $derived(state === 'done' && !bonusOpen && survival);

  function go(fn: () => void) {
    haptic();
    fn();
  }
</script>

<footer>
  <div class="speech"><Bubble text={phrase} /></div>
  <div class="bar">
    <button class="round" aria-label="Menu" onclick={() => go(onmenu)}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor">
        <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="3.5" />
      </svg>
    </button>
    <div class="main">
      {#if state === 'ready'}
        <Button size="lg" onclick={onstart}>Le quiz du jour</Button>
      {:else if state === 'done' && bonusOpen}
        <Button size="lg" onclick={() => app.go({ name: 'bonus' })}>💎 Question bonus</Button>
      {:else if survivalMain}
        <Button size="lg" onclick={() => app.go({ name: 'revision' })}>❤️ Mode survie</Button>
      {:else if state === 'done'}
        <Button size="lg" variant="soft" disabled>
          À demain · ⏳ {waitLabel(minutesUntilParis(app.now, QUESTIONS_HOUR, QUESTIONS_MINUTE))}
        </Button>
      {:else}
        <Button size="lg" disabled>Le quiz du jour</Button>
      {/if}
    </div>
    {#if survival && !survivalMain}
      <button
        class="round survie"
        aria-label="Mode survie"
        onclick={() => go(() => app.go({ name: 'revision' }))}
      >
        ❤️
      </button>
    {:else}
      <span class="round ghost" aria-hidden="true"></span>
    {/if}
  </div>
</footer>

<style>
  footer {
    display: grid;
    padding: var(--sp-3) 20px calc(max(var(--safe-b), 24px) + var(--sp-4));
    /* Fond net (sans flou) qui fond vers la route. */
    background: linear-gradient(transparent, var(--c-bg) 42%);
    margin-top: -64px;
    position: relative;
  }
  .speech {
    display: flex;
    justify-content: center;
    margin-bottom: var(--sp-3);
  }
  .speech :global(.bubble) {
    max-width: 320px;
  }
  .bar {
    display: grid;
    grid-template-columns: 60px 1fr 60px;
    align-items: center;
    gap: var(--sp-2);
  }
  .main {
    display: grid;
  }
  .main :global(button) {
    padding-inline: var(--sp-3);
    white-space: nowrap;
  }
  .round {
    width: 60px;
    height: 60px;
    line-height: 1;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--c-surface);
    color: var(--c-text);
    font-size: 1.5rem;
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      0 4px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%),
      var(--shadow-sm);
    transition: transform var(--dur-fast) var(--ease-out);
  }
  .round:active {
    transform: translateY(3px);
  }
  .survie {
    animation: beat 1.6s ease-in-out infinite;
  }
  .ghost {
    visibility: hidden;
  }
  @keyframes beat {
    0%,
    60%,
    100% {
      transform: scale(1);
    }
    30% {
      transform: scale(1.08);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .survie {
      animation: none;
    }
  }
</style>

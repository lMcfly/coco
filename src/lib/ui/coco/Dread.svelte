<script lang="ts">
  // Easter egg : Coco excédé. Flash saturé (2 par seconde max, rien si mouvement réduit),
  // puis il parle dans le noir, lettre par lettre. Toucher = ligne suivante.
  import { onMount } from 'svelte';
  import { EGG_LINES } from '../../core/egg';
  import { haptic, reduced } from '../motion';
  import { playBlip } from '../sound/sound';

  let { onclose }: { onclose: () => void } = $props();

  const FLASH_MS = 1500;
  const CHAR_MS = 45;
  let phase = $state<'flash' | 'talk'>('flash');
  let line = $state(0);
  let typed = $state('');
  let timer: ReturnType<typeof setTimeout> | undefined;

  const full = $derived(EGG_LINES[line] ?? '');
  const last = $derived(line === EGG_LINES.length - 1);

  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }

  function type(i = 0) {
    typed = full.slice(0, i);
    if (i % 2 === 1 && full[i - 1] !== ' ') playBlip(i);
    if (i < full.length) timer = setTimeout(() => type(i + 1), CHAR_MS);
    else if (last) haptic([60, 40, 120]);
  }

  function next() {
    if (phase !== 'talk') return;
    clearTimeout(timer);
    if (typed !== full) return void (typed = full);
    if (last) return onclose();
    line += 1;
    type();
  }

  onMount(() => {
    haptic([80, 60, 80, 60, 160]);
    timer = setTimeout(
      () => {
        phase = 'talk';
        type();
      },
      reduced() ? 0 : FLASH_MS,
    );
    return () => clearTimeout(timer);
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="dread {phase}"
  use:portal
  role="dialog"
  aria-modal="true"
  aria-label="Coco n’est pas content"
  tabindex="-1"
  onclick={next}
>
  <svg class="face" class:shake={phase === 'flash'} viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="54" class="rim" />
    <circle cx="60" cy="60" r="46" class="coin" />
    <ellipse cx="42" cy="52" rx="12" ry="14" class="hole" />
    <ellipse cx="78" cy="52" rx="12" ry="14" class="hole" />
    <circle cx="42" cy="53" r="4.5" class="eye" />
    <path d="M36 82 Q60 92 84 82" class="grin" />
  </svg>

  {#if phase === 'talk'}
    <button class="box" class:last aria-live="polite">
      <span>{typed}</span>
      {#if typed === full}<span class="more" aria-hidden="true">{last ? '■' : '▼'}</span>{/if}
    </button>
  {/if}
</div>

<style>
  .dread {
    position: fixed;
    inset: 0;
    z-index: 300;
    display: grid;
    place-items: center;
    align-content: center;
    gap: var(--sp-6);
    padding: calc(var(--safe-t) + var(--sp-4)) var(--sp-4) calc(var(--safe-b) + var(--sp-6));
    background: #000;
    color: #fff;
    font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    animation: in 150ms linear;
  }
  /* 3 éclairs à 2 Hz : sous le seuil de 3 flashs/s (WCAG). */
  .flash {
    animation: flash 500ms steps(1) 3;
  }
  .face {
    width: 150px;
    height: 150px;
  }
  .talk .face {
    width: 110px;
    height: 110px;
  }
  .shake {
    animation: shake 90ms linear infinite;
  }
  .rim {
    fill: #4a3500;
  }
  .coin {
    fill: #7a5a06;
  }
  .flash .coin {
    fill: #b8860b;
  }
  .hole {
    fill: #000;
  }
  .eye {
    fill: #fff;
    filter: drop-shadow(0 0 3px #ff1744) drop-shadow(0 0 8px #ff1744);
    animation: glow 1.2s ease-in-out infinite;
  }
  .grin {
    fill: none;
    stroke: #000;
    stroke-width: 4;
    stroke-linecap: round;
  }
  .box {
    width: min(100%, 420px);
    min-height: 120px;
    padding: var(--sp-4);
    border: 4px solid #fff;
    border-radius: 0;
    background: #000;
    color: #fff;
    font: inherit;
    font-size: 1.15rem;
    line-height: 1.5;
    text-align: left;
    display: grid;
    align-content: space-between;
  }
  .box.last {
    color: #ff2b4a;
    letter-spacing: 0.04em;
  }
  .more {
    justify-self: end;
    animation: glow 900ms steps(2) infinite;
  }
  @keyframes flash {
    0% {
      background: #ff0033;
    }
    50% {
      background: #000;
    }
  }
  @keyframes shake {
    25% {
      transform: translate(3px, -2px);
    }
    50% {
      transform: translate(-3px, 2px);
    }
    75% {
      transform: translate(2px, 3px);
    }
  }
  @keyframes glow {
    50% {
      opacity: 0.35;
    }
  }
  @keyframes in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dread,
    .flash,
    .shake,
    .eye,
    .more {
      animation: none;
    }
  }
</style>

<script lang="ts">
  // Easter egg : Coco excédé. Éclairs rouges (2 par seconde max, aucun si mouvement réduit),
  // puis il parle dans le noir, lettre par lettre, sur un thème arcade. Toucher = suite.
  import { onMount } from 'svelte';
  import { EGG_LINES } from '../../core/egg';
  import { DREAD_LOOP, DREAD_LOOP_LENGTH } from '../../core/sounds';
  import { haptic, reduced } from '../motion';
  import { playBlip, startLoop } from '../sound/sound';
  import DreadFace from './DreadFace.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const FLASH_MS = 1500;
  const CHAR_MS = 50;
  const GLITCH = '▓▒░#%&@?';
  let phase = $state<'flash' | 'talk'>('flash');
  let line = $state(0);
  let shown = $state(0);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopMusic = () => {};

  const full = $derived(EGG_LINES[line] ?? '');
  const last = $derived(line === EGG_LINES.length - 1);
  const done = $derived(shown >= full.length);
  // La lettre en cours d'écriture passe par un symbole « corrompu ».
  const typed = $derived(
    done ? full : full.slice(0, shown) + (GLITCH[(shown * 7) % GLITCH.length] ?? ''),
  );

  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }

  function type() {
    if (shown % 2 === 1 && full[shown] !== ' ') playBlip(shown);
    shown += 1;
    if (shown < full.length) timer = setTimeout(type, CHAR_MS);
    else if (last) haptic([60, 40, 160]);
  }

  function next() {
    if (phase !== 'talk') return;
    clearTimeout(timer);
    if (!done) return void (shown = full.length);
    if (last) return close();
    line += 1;
    shown = 0;
    type();
  }

  function close() {
    stopMusic();
    onclose();
  }

  onMount(() => {
    haptic([80, 60, 80, 60, 160]);
    timer = setTimeout(
      () => {
        phase = 'talk';
        stopMusic = startLoop(DREAD_LOOP, DREAD_LOOP_LENGTH);
        type();
      },
      reduced() ? 0 : FLASH_MS,
    );
    return () => {
      clearTimeout(timer);
      stopMusic();
    };
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="dread {phase}"
  class:last
  use:portal
  role="dialog"
  aria-modal="true"
  aria-label="Coco n’est pas content"
  tabindex="-1"
  onclick={next}
>
  <div class="noise" aria-hidden="true"></div>
  <div class="face"><DreadFace angry={last && done} glitch={phase === 'flash'} /></div>

  {#if phase === 'talk'}
    <button class="box" aria-live="polite" aria-label={full}>
      <span class="text" aria-hidden="true">{typed}</span>
      {#if done}<span class="more" aria-hidden="true">{last ? '■' : '▼'}</span>{/if}
    </button>
  {/if}
  <div class="scan" aria-hidden="true"></div>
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
    padding: calc(var(--safe-t) + var(--sp-4)) 20px calc(max(var(--safe-b), 24px) + var(--sp-6));
    background: radial-gradient(circle at 50% 38%, #1a0006 0%, #000 60%);
    color: #f2f2f2;
    font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    overflow: hidden;
    animation: in 200ms linear;
  }
  /* 3 éclairs à 2 Hz : sous le seuil de 3 flashs/s (WCAG 2.3.1). */
  .flash {
    animation: flash 500ms steps(1) 3;
  }
  .noise,
  .scan {
    position: absolute;
    inset: -20%;
    pointer-events: none;
  }
  /* Neige d'écran : grain fixe qui saute, très peu contrasté (pas un flash). */
  .noise {
    opacity: 0.09;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    animation: grain 400ms steps(4) infinite;
  }
  .scan {
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgb(0 0 0 / 0.35) 0 2px, transparent 2px 4px),
      radial-gradient(ellipse at center, transparent 45%, rgb(40 0 6 / 0.85) 100%);
  }
  .face {
    width: 170px;
    height: 170px;
    position: relative;
    z-index: 1;
  }
  /* Pendant qu'il parle, il s'approche lentement. */
  .talk .face {
    animation: creep 14s ease-in forwards;
  }
  .last .face {
    animation: lunge 300ms var(--ease-out) forwards;
  }
  .box {
    position: relative;
    z-index: 1;
    width: min(100%, 420px);
    min-height: 128px;
    padding: var(--sp-4);
    border: 4px solid #f2f2f2;
    border-radius: 0;
    background: #000;
    color: inherit;
    font: inherit;
    font-size: 1.15rem;
    line-height: 1.5;
    text-align: left;
    display: grid;
    align-content: space-between;
    text-shadow:
      -1px 0 rgb(255 0 60 / 0.7),
      1px 0 rgb(0 255 255 / 0.5);
  }
  .last .box {
    color: #ff2b4a;
    border-color: #ff2b4a;
    font-size: 1.3rem;
    letter-spacing: 0.06em;
    animation: shake 120ms linear 6;
  }
  .more {
    justify-self: end;
    animation: blink 900ms steps(2) infinite;
  }
  @keyframes flash {
    0% {
      background: #d0002a;
    }
    50% {
      background: #000;
    }
  }
  @keyframes grain {
    25% {
      transform: translate(-6%, 4%);
    }
    50% {
      transform: translate(5%, -7%);
    }
    75% {
      transform: translate(-3%, -4%);
    }
  }
  @keyframes creep {
    to {
      transform: scale(1.25);
    }
  }
  @keyframes lunge {
    from {
      transform: scale(1.25);
    }
    to {
      transform: scale(1.5) translateY(-6px);
    }
  }
  @keyframes shake {
    25% {
      transform: translate(3px, -2px);
    }
    75% {
      transform: translate(-3px, 2px);
    }
  }
  @keyframes blink {
    50% {
      opacity: 0;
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
    .noise,
    .face,
    .box,
    .more {
      animation: none !important;
    }
  }
</style>

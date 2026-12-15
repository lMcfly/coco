<script lang="ts">
  import type { ThemeId } from '../../core/themes';
  import Accessory from './Accessory.svelte';
  import CocoFace from './CocoFace.svelte';
  import { EMOTION_LABELS, type Emotion } from './types';

  let {
    emotion = 'neutral',
    theme = null,
    size = 160,
    label,
  }: { emotion?: Emotion; theme?: ThemeId | null; size?: number; label?: string } = $props();

  const uid = $props.id();
  const armsUp = $derived(emotion === 'very-happy');
</script>

<svg
  class="coco {emotion}"
  viewBox="-12 -22 224 240"
  width={size}
  height={(size * 240) / 224}
  role="img"
  aria-label={label ?? EMOTION_LABELS[emotion]}
>
  <defs>
    <radialGradient id="{uid}-face" cx="40%" cy="32%" r="72%">
      <stop offset="0" stop-color="var(--coin-gold-light)" />
      <stop offset="0.6" stop-color="var(--coin-gold)" />
      <stop offset="1" stop-color="var(--coin-gold-deep)" />
    </radialGradient>
    <linearGradient id="{uid}-rim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2b321" />
      <stop offset="1" stop-color="var(--coin-rim)" />
    </linearGradient>
  </defs>

  <ellipse class="ground" cx="100" cy="206" rx="46" ry="6" />

  <g class="jumper">
    <g class="legs">
      <path d="M84 170 L80 196" />
      <path d="M116 170 L120 196" />
      <ellipse cx="76" cy="199" rx="10" ry="5.5" />
      <ellipse cx="124" cy="199" rx="10" ry="5.5" />
    </g>

    <g class="upper">
      {#if theme}<Accessory {theme} part="back" />{/if}

      <g class="arm left" class:up={armsUp}>
        <path d="M36 112 Q22 124 20 140" />
        <circle cx="20" cy="142" r="7" />
      </g>
      <g class="arm right" class:up={armsUp}>
        <path d="M164 112 Q178 124 180 140" />
        <circle cx="180" cy="142" r="7" />
        {#if theme}
          <g transform="translate(180 142)"><Accessory {theme} part="hand" /></g>
        {/if}
      </g>

      <g class="body">
        <circle cx="100" cy="110" r="68" fill="url(#{uid}-rim)" />
        <circle cx="100" cy="110" r="58" fill="url(#{uid}-face)" />
        <circle class="dots" cx="100" cy="110" r="52" />
        <path class="gloss" d="M58 80 Q70 56 96 50" />
        {#if theme}<Accessory {theme} part="body" />{/if}
      </g>

      <CocoFace {emotion} />
      {#if theme}
        <Accessory {theme} part="face" />
        <Accessory {theme} part="head" />
      {/if}
    </g>

    {#if emotion === 'sleeping'}
      <g class="zzz">
        <text x="160" y="40">z</text>
        <text x="174" y="20">z</text>
      </g>
    {/if}
  </g>
</svg>

<style>
  svg {
    display: block;
    overflow: visible;
  }
  .ground {
    fill: rgb(60 40 10 / 12%);
  }
  .legs path,
  .arm path {
    fill: none;
    stroke: var(--coin-rim);
    stroke-width: 7;
    stroke-linecap: round;
  }
  .legs ellipse,
  .arm circle {
    fill: var(--coin-rim);
  }
  .dots {
    fill: none;
    stroke: var(--coin-gold-deep);
    stroke-width: 2.5;
    stroke-dasharray: 1 7;
    stroke-linecap: round;
    opacity: 0.7;
  }
  .gloss {
    fill: none;
    stroke: #fff6cf;
    stroke-width: 6;
    stroke-linecap: round;
    opacity: 0.6;
  }
  .zzz text {
    font: 800 20px var(--font-ui);
    fill: var(--c-text-soft);
    animation: zzz 3s var(--ease-out) infinite;
  }
  .zzz text:nth-child(2) {
    font-size: 15px;
    animation-delay: 1.5s;
  }

  /* — Parties animables (transform autour du bas de la pièce) — */
  .upper,
  .jumper,
  .arm {
    transform-box: view-box;
    transition: transform var(--dur-slow) var(--ease-bounce);
  }
  .upper {
    transform-origin: 100px 178px;
    animation: breathe 3.2s var(--ease-in-out) infinite alternate;
  }
  .arm.left {
    transform-origin: 36px 112px;
  }
  .arm.right {
    transform-origin: 164px 112px;
  }
  .arm.left.up {
    transform: rotate(118deg);
  }
  .arm.right.up {
    transform: rotate(-118deg);
  }

  .very-happy .jumper {
    animation: jump 1.1s var(--ease-out) infinite;
  }
  .very-happy .arm {
    animation: wave 0.55s var(--ease-in-out) infinite alternate;
  }
  .sad .upper {
    animation: droop 4s var(--ease-in-out) infinite alternate;
  }
  .thinking .upper {
    animation: ponder 2.6s var(--ease-in-out) infinite alternate;
  }
  .sleeping .upper {
    animation-duration: 4.8s;
  }

  @keyframes breathe {
    to {
      transform: translateY(-2px) scale(1.015, 1.025);
    }
  }
  @keyframes jump {
    0%,
    45%,
    100% {
      transform: translateY(0);
    }
    20% {
      transform: translateY(-22px);
    }
    35% {
      transform: translateY(0) scale(1.04, 0.96);
    }
  }
  @keyframes wave {
    from {
      translate: 0 0;
    }
    to {
      translate: 0 -4px;
    }
  }
  @keyframes droop {
    from {
      transform: translateY(3px) rotate(-1deg);
    }
    to {
      transform: translateY(5px) rotate(1deg);
    }
  }
  @keyframes ponder {
    from {
      transform: rotate(-3deg);
    }
    to {
      transform: rotate(3deg);
    }
  }
  @keyframes zzz {
    from {
      transform: translate(0, 6px);
      opacity: 0;
    }
    40% {
      opacity: 1;
    }
    to {
      transform: translate(8px, -14px);
      opacity: 0;
    }
  }
</style>

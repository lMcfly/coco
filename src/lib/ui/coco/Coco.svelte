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
  const g = (name: string) => `url(#${uid}-${name})`;
</script>

<!--
  Rendu 2,5D : tranche de pièce visible (épaisseur), biseau éclairé en haut à gauche,
  reflet spéculaire, ombres douces floutées, membres « tubulaires » (trait sombre + reflet).
  Le léger pivot (`.turn`) décale tranche et visage en sens opposés : effet de rotation.
-->
<svg
  class="coco {emotion}"
  viewBox="-12 -22 224 240"
  width={size}
  height={(size * 240) / 224}
  role="img"
  aria-label={label ?? EMOTION_LABELS[emotion]}
>
  <defs>
    <radialGradient id="{uid}-face" cx="36%" cy="30%" r="78%">
      <stop offset="0" stop-color="#fff6c4" />
      <stop offset="0.28" stop-color="#ffdc55" />
      <stop offset="0.68" stop-color="#f4b62a" />
      <stop offset="1" stop-color="#d48a0c" />
    </radialGradient>
    <linearGradient id="{uid}-bevel" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
      <stop offset="0" stop-color="#ffeb9c" />
      <stop offset="0.45" stop-color="#f2b321" />
      <stop offset="1" stop-color="#9a5a08" />
    </linearGradient>
    <linearGradient id="{uid}-inner" x1="0.85" y1="0.95" x2="0.15" y2="0.1">
      <stop offset="0" stop-color="#fff1b0" />
      <stop offset="1" stop-color="#b8740a" />
    </linearGradient>
    <linearGradient id="{uid}-edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7a4705" />
      <stop offset="0.55" stop-color="#c48416" />
      <stop offset="1" stop-color="#6e3f04" />
    </linearGradient>
    <radialGradient id="{uid}-spec" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff" stop-opacity="0.9" />
      <stop offset="1" stop-color="#fff" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="{uid}-ball" cx="35%" cy="30%" r="70%">
      <stop offset="0" stop-color="#f6c04a" />
      <stop offset="1" stop-color="#9a5a08" />
    </radialGradient>
    <filter id="{uid}-blur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="{uid}-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#5a3205" flood-opacity="0.35" />
    </filter>
  </defs>

  <ellipse class="ground" cx="100" cy="204" rx="52" ry="8" filter={g('blur')} />

  <g class="jumper">
    <g class="legs">
      <path class="limb" d="M84 168 L80 194" />
      <path class="limb hi" d="M83 170 L79.5 192" />
      <path class="limb" d="M116 168 L120 194" />
      <path class="limb hi" d="M115 170 L119.5 192" />
      <ellipse cx="76" cy="198" rx="11" ry="6.5" fill={g('ball')} />
      <ellipse cx="124" cy="198" rx="11" ry="6.5" fill={g('ball')} />
    </g>

    <g class="upper">
      {#if theme}<g filter={g('soft')}><Accessory {theme} part="back" /></g>{/if}

      <g class="arm left" class:up={armsUp}>
        <path class="limb" d="M38 112 Q22 124 20 140" />
        <path class="limb hi" d="M37 112.5 Q22.5 123 19.5 138" />
        <circle cx="20" cy="142" r="8" fill={g('ball')} />
      </g>
      <g class="arm right" class:up={armsUp}>
        <path class="limb" d="M162 112 Q178 124 180 140" />
        <path class="limb hi" d="M161 112.5 Q176.5 123 179.5 138" />
        <circle cx="180" cy="142" r="8" fill={g('ball')} />
        {#if theme}
          <g transform="translate(180 142)" filter={g('soft')}>
            <Accessory {theme} part="hand" />
          </g>
        {/if}
      </g>

      <g class="turn">
        <g class="edge">
          <circle cx="105" cy="115" r="68" fill={g('edge')} />
          <circle class="reeds" cx="105" cy="115" r="67" />
        </g>
        <g class="body" filter={g('soft')}>
          <circle cx="100" cy="110" r="68" fill={g('bevel')} />
          <circle cx="100" cy="110" r="58.5" fill={g('inner')} />
          <circle cx="100" cy="110" r="56" fill={g('face')} />
          <circle class="dots" cx="100" cy="110" r="50" />
          <ellipse cx="74" cy="70" rx="26" ry="14" fill={g('spec')} transform="rotate(-35 74 70)" />
          <path class="rimlight" d="M150 152 A68 68 0 0 1 64 168" />
          {#if theme}<Accessory {theme} part="body" />{/if}
        </g>

        <g class="features">
          <CocoFace {emotion} />
          {#if theme}
            <g filter={g('soft')}><Accessory {theme} part="face" /></g>
            <g filter={g('soft')}><Accessory {theme} part="head" /></g>
          {/if}
        </g>
      </g>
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
    fill: rgb(70 40 5 / 28%);
  }
  .limb {
    fill: none;
    stroke: #a8650a;
    stroke-width: 8;
    stroke-linecap: round;
  }
  .limb.hi {
    stroke: #f3c04f;
    stroke-width: 2.5;
    opacity: 0.85;
  }
  .reeds {
    fill: none;
    stroke: #5e3603;
    stroke-width: 2;
    stroke-dasharray: 1.2 3.2;
    opacity: 0.55;
  }
  .dots {
    fill: none;
    stroke: #c98912;
    stroke-width: 2.5;
    stroke-dasharray: 0.5 7;
    stroke-linecap: round;
    opacity: 0.75;
  }
  .rimlight {
    fill: none;
    stroke: #ffe9a3;
    stroke-width: 2;
    stroke-linecap: round;
    opacity: 0.5;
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

  /* — Parties animables — */
  .upper,
  .jumper,
  .arm,
  .edge,
  .features {
    transform-box: view-box;
    transition: transform var(--dur-slow) var(--ease-bounce);
  }
  .upper {
    transform-origin: 100px 178px;
    animation: breathe 3.2s var(--ease-in-out) infinite alternate;
  }
  /* Pivot 2,5D : la tranche part d'un côté, le visage de l'autre. */
  .edge {
    animation: edge-turn 6s var(--ease-in-out) infinite alternate;
  }
  .features {
    animation: face-turn 6s var(--ease-in-out) infinite alternate;
  }
  .arm.left {
    transform-origin: 38px 112px;
  }
  .arm.right {
    transform-origin: 162px 112px;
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
  @keyframes edge-turn {
    from {
      transform: translateX(-9px);
    }
    to {
      transform: translateX(0);
    }
  }
  @keyframes face-turn {
    from {
      transform: translateX(3px);
    }
    to {
      transform: translateX(-2px);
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

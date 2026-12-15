<script lang="ts">
  import type { Emotion } from './types';

  let { emotion }: { emotion: Emotion } = $props();

  const uid = $props.id();
  const closedEyes = $derived(emotion === 'very-happy' || emotion === 'sleeping');
  // Pensif : le regard part en haut à droite.
  const look = $derived(emotion === 'thinking' ? { x: 3, y: -4 } : { x: 0, y: 0 });
</script>

<defs>
  <radialGradient id="{uid}-eye" cx="40%" cy="35%" r="70%">
    <stop offset="0" stop-color="#6b4320" />
    <stop offset="1" stop-color="#1e1006" />
  </radialGradient>
  <filter id="{uid}-cheek" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="2.2" />
  </filter>
</defs>

<g class="face">
  {#if emotion === 'sad'}
    <path class="brow" d="M66 90 Q74 82 86 82" />
    <path class="brow" d="M134 90 Q126 82 114 82" />
  {/if}

  <g class="eyes" class:closed={closedEyes}>
    {#if emotion === 'very-happy'}
      <path class="line" d="M70 104 Q78 90 86 104" />
      <path class="line" d="M114 104 Q122 90 130 104" />
    {:else if emotion === 'sleeping'}
      <path class="line" d="M70 100 Q78 108 86 100" />
      <path class="line" d="M114 100 Q122 108 130 100" />
    {:else}
      <ellipse cx="78" cy="100" rx="8.5" ry="12.5" fill="url(#{uid}-eye)" />
      <ellipse cx="122" cy="100" rx="8.5" ry="12.5" fill="url(#{uid}-eye)" />
      <circle class="shine" cx={81 + look.x} cy={95 + look.y} r="3.2" />
      <circle class="shine" cx={125 + look.x} cy={95 + look.y} r="3.2" />
      <circle class="shine small" cx={75.5 + look.x} cy={106 + look.y} r="1.4" />
      <circle class="shine small" cx={119.5 + look.x} cy={106 + look.y} r="1.4" />
    {/if}
  </g>

  <ellipse class="cheek" cx="62" cy="124" rx="11" ry="6.5" filter="url(#{uid}-cheek)" />
  <ellipse class="cheek" cx="138" cy="124" rx="11" ry="6.5" filter="url(#{uid}-cheek)" />

  <g class="mouth">
    {#if emotion === 'happy'}
      <path class="line" d="M84 124 Q100 144 116 124" />
    {:else if emotion === 'very-happy'}
      <path class="open" d="M80 122 Q100 156 120 122 Z" />
      <path class="tongue" d="M90 136 Q100 132 110 136 Q100 148 90 136 Z" />
    {:else if emotion === 'sad'}
      <path class="line" d="M86 138 Q100 126 114 138" />
      <path class="tear" d="M128 112 q4 8 0 10 q-4 -2 0 -10 Z" />
    {:else if emotion === 'thinking'}
      <path class="line" d="M92 134 L110 129" />
    {:else if emotion === 'sleeping'}
      <ellipse class="open" cx="100" cy="134" rx="4" ry="5" />
    {:else}
      <path class="line" d="M88 128 Q100 137 112 128" />
    {/if}
  </g>
</g>

<style>
  .open {
    fill: var(--coin-ink);
  }
  .shine {
    fill: #fff;
  }
  .shine.small {
    opacity: 0.7;
  }
  .line,
  .brow {
    fill: none;
    stroke: var(--coin-ink);
    stroke-width: 5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .brow {
    stroke-width: 4;
  }
  .cheek {
    fill: var(--coin-cheek);
    opacity: 0.75;
  }
  .tongue {
    fill: #ff7d8e;
  }
  .tear {
    fill: #8fd0ff;
    animation: tear 2.4s var(--ease-in-out) infinite;
  }
  .eyes:not(.closed) {
    transform-box: fill-box;
    transform-origin: center;
    animation: blink 4.5s infinite;
  }
  @keyframes blink {
    0%,
    94%,
    100% {
      transform: scaleY(1);
    }
    97% {
      transform: scaleY(0.1);
    }
  }
  @keyframes tear {
    0% {
      transform: translateY(0);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    100% {
      transform: translateY(14px);
      opacity: 0;
    }
  }
</style>

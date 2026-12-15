<script lang="ts">
  import type { Emotion } from './types';

  let { emotion }: { emotion: Emotion } = $props();

  const closedEyes = $derived(emotion === 'very-happy' || emotion === 'sleeping');
  // Pensif : le regard part en haut à droite.
  const look = $derived(emotion === 'thinking' ? { x: 3, y: -4 } : { x: 0, y: 0 });
</script>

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
      <ellipse class="eye" cx="78" cy="100" rx="8" ry="12" />
      <ellipse class="eye" cx="122" cy="100" rx="8" ry="12" />
      <circle class="shine" cx={81 + look.x} cy={95 + look.y} r="3" />
      <circle class="shine" cx={125 + look.x} cy={95 + look.y} r="3" />
    {/if}
  </g>

  <ellipse class="cheek" cx="62" cy="124" rx="10" ry="6" />
  <ellipse class="cheek" cx="138" cy="124" rx="10" ry="6" />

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
  .eye,
  .open {
    fill: var(--coin-ink);
  }
  .shine {
    fill: #fff;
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
    opacity: 0.6;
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

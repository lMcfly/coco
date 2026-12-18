<script lang="ts">
  // Coco « de l'autre côté » : pièce ternie et fendue, orbites noires qui coulent,
  // un œil rouge qui brûle, sourire cousu. À la fin, les deux yeux s'allument.
  let { angry = false, glitch = false }: { angry?: boolean; glitch?: boolean } = $props();
</script>

<svg viewBox="0 0 120 120" class:glitch aria-hidden="true">
  <defs>
    <radialGradient id="dread-coin" cx="0.4" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#6b5212" />
      <stop offset="1" stop-color="#2a1d02" />
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="55" class="rim" />
  <circle cx="60" cy="60" r="47" fill="url(#dread-coin)" />
  <!-- Fêlures -->
  <path d="M60 13 L56 28 L63 36 L58 47" class="crack" />
  <path d="M104 70 L92 72 L88 82" class="crack" />
  <!-- Orbites et coulures -->
  <path d="M41 63 C40 72 42 80 40 90" class="drip" />
  <path d="M80 64 C81 70 79 75 80 82" class="drip" />
  <ellipse cx="41" cy="52" rx="13" ry="15" class="hole" />
  <ellipse cx="79" cy="52" rx="13" ry="15" class="hole" />
  <!-- Œil gauche : pupille qui brûle ; œil droit : un point blanc, ou rouge quand il se fâche -->
  <circle cx="41" cy="54" r="5" class="eye" />
  <circle cx="79" cy="54" r={angry ? 5 : 1.6} class={angry ? 'eye' : 'dot'} />
  <!-- Sourire cousu -->
  <path d="M30 84 Q60 {angry ? 104 : 96} 90 84" class="mouth" />
  {#each [38, 48, 60, 72, 82] as x (x)}
    <path d="M{x} {angry ? 86 : 84} l0 {angry ? 12 : 9}" class="stitch" />
  {/each}
</svg>

<style>
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .glitch {
    filter: drop-shadow(-4px 0 rgb(255 0 60 / 0.8)) drop-shadow(4px 0 rgb(0 255 255 / 0.6));
    animation: jitter 90ms steps(2) infinite;
  }
  .rim {
    fill: #1f1500;
    stroke: #3d2b04;
    stroke-width: 2;
  }
  .crack {
    fill: none;
    stroke: #0b0700;
    stroke-width: 1.6;
    stroke-linejoin: bevel;
  }
  .drip {
    fill: none;
    stroke: #000;
    stroke-width: 4;
    stroke-linecap: round;
    opacity: 0.85;
  }
  .hole {
    fill: #000;
  }
  .eye {
    fill: #fff;
    filter: drop-shadow(0 0 2px #ff1744) drop-shadow(0 0 7px #ff1744) drop-shadow(0 0 14px #ff1744);
    animation: burn 1.4s ease-in-out infinite;
  }
  .dot {
    fill: #fff;
    opacity: 0.8;
  }
  .mouth,
  .stitch {
    fill: none;
    stroke: #000;
    stroke-width: 3;
    stroke-linecap: round;
    transition: d 300ms;
  }
  .stitch {
    stroke-width: 2;
  }
  @keyframes burn {
    50% {
      opacity: 0.55;
    }
  }
  @keyframes jitter {
    50% {
      transform: translate(3px, -2px) skewX(4deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .glitch,
    .eye {
      animation: none;
    }
  }
</style>

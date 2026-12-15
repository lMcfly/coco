<script lang="ts">
  // Chemin pavé en relief (tranche + ombre). La partie parcourue est pavée d'or, se dévoile
  // au premier affichage et scintille.
  let {
    d,
    lit,
    sparks,
    width,
    height,
  }: {
    d: string;
    lit: string;
    sparks: readonly { x: number; y: number }[];
    width: number;
    height: number;
  } = $props();
  const uid = $props.id();
</script>

<div class="layer" aria-hidden="true">
  <svg {width} {height}>
    <defs>
      <mask id="{uid}-reveal" maskUnits="userSpaceOnUse" x="0" y="0" {width} {height}>
        <path class="reveal" d={lit} pathLength="1" />
      </mask>
    </defs>
    <path class="shadow" {d} />
    <path class="side" {d} />
    <path class="top" {d} />
    <path class="bevel" {d} />
    <path class="joints" {d} />
    {#if lit}
      <g mask="url(#{uid}-reveal)">
        <path class="side gold" d={lit} />
        <path class="top gold" d={lit} />
        <path class="bevel gold" d={lit} />
        <path class="joints gold" d={lit} />
      </g>
    {/if}
  </svg>
  {#each sparks as s, k (k)}
    <span class="spark" style:left="{s.x}px" style:top="{s.y}px" style:--k={k}></span>
  {/each}
</div>

<style>
  .layer,
  svg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .shadow {
    stroke: rgb(0 0 0 / 22%);
    stroke-width: 50;
    translate: 0 14px;
    filter: blur(5px);
  }
  .side {
    stroke: color-mix(in srgb, var(--c-decor-soft) 55%, #000 40%);
    stroke-width: 46;
    translate: 0 9px;
  }
  .top {
    stroke: color-mix(in srgb, var(--c-decor-soft) 88%, #fff 12%);
    stroke-width: 44;
  }
  .bevel {
    stroke: rgb(255 255 255 / 22%);
    stroke-width: 26;
  }
  .joints {
    stroke: color-mix(in srgb, var(--c-decor-soft) 70%, #000 22%);
    stroke-width: 40;
    stroke-dasharray: 2.5 17;
    opacity: 0.55;
  }
  .side.gold {
    stroke: #b06f0e;
  }
  .top.gold {
    stroke: #ffcf3d;
  }
  .bevel.gold {
    stroke: rgb(255 246 190 / 70%);
  }
  .joints.gold {
    stroke: #d18f14;
    opacity: 0.7;
  }
  .reveal {
    stroke: #fff;
    stroke-width: 90;
    stroke-dasharray: 1;
    animation: reveal var(--dur-slow) var(--ease-out) 120ms both;
  }
  .spark {
    position: absolute;
    width: 12px;
    height: 12px;
    margin: -6px;
    background: radial-gradient(circle, #fff 0 22%, #ffe680 40%, transparent 70%);
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
    opacity: 0;
    animation: twinkle 2.8s var(--ease-in-out) infinite;
    animation-delay: calc(var(--k) * 0.53s);
  }
  @keyframes reveal {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes twinkle {
    0%,
    60%,
    100% {
      opacity: 0;
      transform: scale(0.3) rotate(0);
    }
    75% {
      opacity: 1;
      transform: scale(1.2) rotate(45deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .reveal {
      animation: none;
    }
    .spark {
      display: none;
    }
  }
</style>

<script lang="ts">
  // Pièce rare (sans-faute) : halo irisé et petites étoiles qui scintillent autour.
  const STARS = [
    { x: 6, y: 14, d: 0 },
    { x: 84, y: 8, d: 0.7 },
    { x: 90, y: 58, d: 1.4 },
    { x: 2, y: 62, d: 2.1 },
  ];
</script>

<span class="halo" aria-hidden="true"></span>
{#each STARS as s, i (i)}
  <span
    class="star"
    style:left="{s.x}%"
    style:top="{s.y}%"
    style:animation-delay="{s.d}s"
    aria-hidden="true"
  >
    ✦
  </span>
{/each}

<style>
  .halo {
    position: absolute;
    left: 50%;
    top: 45%;
    width: 84px;
    height: 84px;
    translate: -50% -50%;
    border-radius: 50%;
    background: conic-gradient(
      from 0deg,
      rgb(255 236 140 / 0.55),
      rgb(255 150 200 / 0.45),
      rgb(140 220 255 / 0.5),
      rgb(190 255 170 / 0.45),
      rgb(255 236 140 / 0.55)
    );
    filter: blur(8px);
    z-index: -1;
    animation: turn 6s linear infinite;
    pointer-events: none;
  }
  .star {
    position: absolute;
    color: #fff6c4;
    font-size: 0.85rem;
    text-shadow: 0 0 6px rgb(255 220 120 / 0.9);
    animation: twinkle 2.8s ease-in-out infinite both;
    pointer-events: none;
  }
  @keyframes turn {
    to {
      rotate: 360deg;
    }
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0;
      transform: scale(0.4);
    }
    40% {
      opacity: 1;
      transform: scale(1.1) rotate(20deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .halo,
    .star {
      animation: none;
    }
    .star {
      opacity: 0.9;
    }
  }
</style>

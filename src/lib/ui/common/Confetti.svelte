<script lang="ts">
  // Confettis CSS légers (aucune librairie) ; rien si mouvement réduit (durées à 1 ms).
  const COLORS = ['#f7c331', '#ff8a8a', '#3de0d0', '#6a3fc8', '#0b7a4b', '#ff5c9f'];
  const pieces = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 9) * 0.07,
    duration: 1.6 + ((i * 13) % 10) / 10,
    color: COLORS[i % COLORS.length],
    rotate: (i * 47) % 360,
    drift: ((i * 29) % 60) - 30,
  }));
</script>

<div class="confetti" aria-hidden="true">
  {#each pieces as p, i (i)}
    <span
      style:left="{p.left}%"
      style:background={p.color}
      style:animation-delay="{p.delay}s"
      style:animation-duration="{p.duration}s"
      style:--rot="{p.rotate}deg"
      style:--drift="{p.drift}px"
    ></span>
  {/each}
</div>

<style>
  .confetti {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 30;
  }
  span {
    position: absolute;
    top: -16px;
    width: 9px;
    height: 14px;
    border-radius: 2px;
    animation: fall linear forwards;
  }
  @keyframes fall {
    from {
      transform: translate(0, 0) rotate(var(--rot));
      opacity: 1;
    }
    to {
      transform: translate(var(--drift), 105vh) rotate(calc(var(--rot) + 540deg));
      opacity: 0.8;
    }
  }
</style>

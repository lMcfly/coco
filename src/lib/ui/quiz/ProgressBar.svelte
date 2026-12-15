<script lang="ts">
  let { current, total }: { current: number; total: number } = $props();
</script>

<div
  class="bar"
  role="progressbar"
  aria-valuemin={1}
  aria-valuemax={total}
  aria-valuenow={current}
  aria-label="Question {current} sur {total}"
>
  {#each Array.from({ length: total }, (_, i) => i) as i (i)}
    <span class:done={i < current - 1} class:current={i === current - 1}></span>
  {/each}
</div>

<style>
  .bar {
    display: flex;
    gap: 6px;
    flex: 1;
  }
  span {
    flex: 1;
    height: 10px;
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
    transition: background var(--dur-slow) var(--ease-out);
  }
  .done {
    background: var(--c-accent);
  }
  .current {
    background: linear-gradient(90deg, var(--c-accent), var(--c-decor));
    animation: glow 1.4s var(--ease-in-out) infinite alternate;
  }
  @keyframes glow {
    to {
      opacity: 0.65;
    }
  }
</style>

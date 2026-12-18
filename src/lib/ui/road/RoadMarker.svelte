<script lang="ts">
  // Coco à côté de sa pièce. Avec `from` (pièce d'hier), il marche jusqu'à la pièce du jour.
  import type { Snippet } from 'svelte';
  import { ms } from '../motion';

  type Point = { x: number; y: number };
  let {
    point,
    from,
    left,
    children,
  }: { point: Point; from?: Point | undefined; left: boolean; children: Snippet } = $props();

  let arrived = $state(false);
  $effect(() => {
    if (!from) return;
    const t = setTimeout(() => (arrived = true), ms(450) || 1);
    return () => clearTimeout(t);
  });
  const at = $derived(from && !arrived ? from : point);
</script>

<div class="marker" class:left class:walking={!!from} style:left="{at.x}px" style:top="{at.y}px">
  {@render children()}
</div>

<style>
  .marker {
    position: absolute;
    translate: 30px -60%;
    pointer-events: none;
    z-index: 2;
  }
  .marker.left {
    translate: calc(-100% - 30px) -60%;
  }
  .marker.walking {
    transition:
      left 900ms var(--ease-in-out),
      top 900ms var(--ease-in-out);
    animation: step 300ms ease-in-out 450ms 3;
  }
  @keyframes step {
    50% {
      transform: translateY(-10px) rotate(-6deg);
    }
  }
</style>

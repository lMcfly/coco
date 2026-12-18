<script lang="ts">
  // Feuille du bas : glisse à l'ouverture ; se ferme en touchant le fond, avec Échap,
  // ou d'un geste vers le bas depuis sa poignée (bande du haut).
  import type { Snippet } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { DUR, ms } from '../motion';

  let { onclose, children }: { onclose: () => void; children: Snippet } = $props();

  const CLOSE_AT = 90; // px tirés vers le bas pour fermer
  let startY = $state<number | null>(null);
  let startTime = 0;
  let drag = $state(0);

  function down(e: PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    startY = e.clientY;
    startTime = performance.now();
  }

  function move(e: PointerEvent) {
    if (startY === null) return;
    drag = Math.max(0, e.clientY - startY);
  }

  function up() {
    if (startY === null) return;
    const fast = drag / Math.max(1, performance.now() - startTime) > 0.6;
    startY = null;
    if (drag > CLOSE_AT || (fast && drag > 30)) onclose();
    else drag = 0;
  }

  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={key} />

<div
  class="backdrop"
  transition:fade={{ duration: ms(DUR.base) }}
  onclick={onclose}
  aria-hidden="true"
></div>
<div
  class="sheet"
  class:dragging={startY !== null && drag > 0}
  role="dialog"
  aria-modal="true"
  style:transform={drag ? `translateY(${drag}px)` : undefined}
  transition:fly={{ y: 300, duration: ms(DUR.slow) }}
>
  <div
    class="handle"
    aria-hidden="true"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
  >
    <div class="grip"></div>
  </div>
  {@render children()}
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: var(--c-overlay);
    z-index: 20;
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 21;
    max-height: 85%;
    overflow-y: auto;
    overscroll-behavior: contain;
    background: var(--c-surface);
    color: var(--c-text);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    padding: var(--sp-3) var(--sp-5) calc(var(--sp-5) + var(--safe-b));
    box-shadow: var(--shadow-lg);
    transition: transform var(--dur-base) var(--ease-out);
  }
  .sheet.dragging {
    transition: none;
  }
  /* Poignée : toute la bande du haut se tire vers le bas. */
  .handle {
    display: grid;
    place-items: center;
    height: 32px;
    margin: calc(var(--sp-3) * -1) calc(var(--sp-5) * -1) var(--sp-2);
    touch-action: none;
    cursor: grab;
  }
  .grip {
    width: 44px;
    height: 5px;
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
  }
</style>

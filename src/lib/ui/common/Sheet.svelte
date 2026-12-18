<script lang="ts">
  // Feuille du bas : glisse à l'ouverture ; se ferme en touchant le fond, avec Échap,
  // ou d'un geste vers le bas depuis sa poignée (bande du haut).
  import { onMount, type Snippet } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { DUR, ms } from '../motion';

  let { onclose, label, children }: { onclose: () => void; label: string; children: Snippet } =
    $props();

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

  // Accessibilité : le focus entre dans la feuille, y reste (Tab), puis revient où il était.
  let sheet = $state<HTMLDivElement>();
  onMount(() => {
    const before = document.activeElement as HTMLElement | null;
    sheet?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  });

  const FOCUSABLE = 'button:not([disabled]), [href], input, textarea, select, [tabindex="0"]';

  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose();
    if (e.key !== 'Tab' || !sheet) return;
    const items = [...sheet.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return e.preventDefault();
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === sheet)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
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
  bind:this={sheet}
  tabindex="-1"
  class="sheet"
  class:dragging={startY !== null && drag > 0}
  role="dialog"
  aria-modal="true"
  aria-label={label}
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
    padding: var(--sp-3) var(--sp-5) calc(max(var(--safe-b), 24px) + var(--sp-4));
    box-shadow: var(--shadow-lg);
    transition: transform var(--dur-base) var(--ease-out);
  }
  .sheet:focus {
    outline: none;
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

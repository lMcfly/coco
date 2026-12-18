<script lang="ts">
  // Chargement des questions : la forme de l'écran, qui « respire » doucement (web.dev).
  import Coco from '../coco/Coco.svelte';
  import { app } from '../../app/app.svelte';
</script>

<div class="skeleton" aria-busy="true" aria-label="Chargement des questions">
  <span class="vt-coco"><Coco emotion="thinking" theme={app.theme} size={64} /></span>
  <div class="q"><span></span><span class="short"></span></div>
  {#each [0, 1, 2, 3] as i (i)}<div class="choice" style:--i={i}></div>{/each}
</div>

<style>
  .skeleton {
    display: grid;
    justify-items: center;
    gap: var(--sp-3);
  }
  .q,
  .choice {
    width: 100%;
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 7%, transparent);
    animation: breathe 1.4s ease-in-out infinite;
    animation-delay: calc(var(--i, 0) * 120ms);
  }
  .q {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    padding: var(--sp-5) var(--sp-4);
  }
  .q span {
    width: 80%;
    height: 18px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-text) 9%, transparent);
  }
  .q .short {
    width: 50%;
  }
  .choice {
    height: 60px;
  }
  @keyframes breathe {
    50% {
      opacity: 0.45;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .q,
    .choice {
      animation: none;
    }
  }
</style>

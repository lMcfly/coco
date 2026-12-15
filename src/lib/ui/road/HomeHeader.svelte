<script lang="ts">
  // Capsule du haut de la route : série, thème du mois, pièces gagnées, réglages.
  import Button from '../common/Button.svelte';

  let {
    streak,
    title,
    won,
    elapsed,
    onsettings,
  }: { streak: number; title: string; won: number; elapsed: number; onsettings: () => void } =
    $props();
</script>

<header>
  <div class="streak" aria-label="Série : {streak} jours d’affilée">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-5 1-8Z" />
    </svg>
    <strong>{streak}</strong>
  </div>
  <div class="title">
    <span class="theme">{title}</span>
    <span class="score">{won}/{elapsed} pièces</span>
  </div>
  <Button variant="ghost" label="Réglages" onclick={onsettings}>
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.8 1.7 1L11 21h4l.4-2.6c.6-.2 1.2-.6 1.7-1l2.5 1 2-3.4ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
      />
    </svg>
  </Button>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: var(--sp-2) var(--sp-3) var(--sp-1);
    padding: var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-3);
    border-radius: var(--radius-lg);
    background: color-mix(in srgb, var(--c-surface) 72%, transparent);
    -webkit-backdrop-filter: blur(14px) saturate(1.4);
    backdrop-filter: blur(14px) saturate(1.4);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
    position: relative;
    z-index: 2;
  }
  .streak {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    min-width: 64px;
    font-size: var(--fs-lg);
  }
  .streak svg {
    width: 26px;
    height: 26px;
    fill: var(--c-streak);
    filter: drop-shadow(0 0 6px rgb(255 170 0 / 50%));
  }
  .title {
    display: grid;
    text-align: center;
    line-height: var(--lh-tight);
  }
  .theme {
    font-weight: var(--fw-bold);
    font-size: var(--fs-lg);
  }
  .score {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
</style>

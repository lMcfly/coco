<script lang="ts">
  // Capsule du haut de la route : série, thème du mois, pièces gagnées (le menu est en bas,
  // à portée de pouce).
  let {
    streak,
    title,
    won,
    elapsed,
  }: { streak: number; title: string; won: number; elapsed: number } = $props();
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
  <span class="spacer" aria-hidden="true"></span>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: var(--sp-2) var(--sp-3) var(--sp-1);
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-lg);
    /* Fond plein, sans flou : le texte reste net quoi qu'il y ait dessous. */
    background: var(--c-surface);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
    position: relative;
    z-index: 2;
  }
  .spacer {
    min-width: 64px;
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

<script lang="ts">
  // Tuto iPhone : sans ajout à l'écran d'accueil, pas de notifications (LESSONS [iOS]).
</script>

<ol class="steps">
  <li>
    <span class="num">1</span>
    <span>
      Dans <strong>Safari</strong>, touche le bouton <strong>Partager</strong>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-label="(icône Partager)">
        <path
          d="M12 3v12M8 7l4-4 4 4M6 11H5v9h14v-9h-1"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>
  </li>
  <li>
    <span class="num">2</span>
    <span>Choisis <strong>« Sur l’écran d’accueil »</strong></span>
  </li>
  <li>
    <span class="num">3</span>
    <span>
      Ouvre Coco <strong>depuis la nouvelle icône</strong>, puis active les notifications.
    </span>
  </li>
</ol>

<style>
  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
    text-align: left;
  }
  li {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
  }
  .num {
    flex: none;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--c-accent);
    color: var(--c-accent-text);
    font-weight: var(--fw-bold);
  }
  svg {
    vertical-align: middle;
  }
</style>

<script lang="ts">
  // Récupère d'un coup toutes les copies de secours du téléphone (données mises de côté).
  import { app } from '../../app/app.svelte';
  import { listRescueCopies, restoreAll } from '../../storage/rescue';
  import Button from '../common/Button.svelte';

  let { ondone }: { ondone?: () => void } = $props();

  let copies = $state(listRescueCopies(localStorage));
  let message = $state('');
  const days = $derived(new Set(copies.flatMap((c) => Object.keys(c.progress.days))).size);

  function restore() {
    const before = Object.keys(app.progress.days).length;
    if (!app.restore(restoreAll(app.progress, copies))) {
      message = 'Impossible d’enregistrer sur ce téléphone (stockage plein ?).';
      return;
    }
    const added = Object.keys(app.progress.days).length - before;
    message = `Progression récupérée : ${added} jour${added > 1 ? 's' : ''} retrouvé${added > 1 ? 's' : ''}.`;
    copies = [];
    ondone?.();
  }
</script>

{#if copies.length > 0}
  <div class="rescue">
    <p>
      {copies.length} copie{copies.length > 1 ? 's' : ''} de secours trouvée{copies.length > 1
        ? 's'
        : ''} sur ce téléphone ({days} jour{days > 1 ? 's' : ''} joué{days > 1 ? 's' : ''}).
    </p>
    <Button onclick={restore}>Tout restaurer</Button>
  </div>
{:else if message}
  <p class="done" role="status">{message}</p>
{/if}

<style>
  .rescue {
    display: grid;
    gap: var(--sp-2);
  }
  p {
    margin: 0;
    font-size: var(--fs-sm);
  }
  .done {
    font-weight: var(--fw-bold);
    color: var(--c-success);
  }
</style>

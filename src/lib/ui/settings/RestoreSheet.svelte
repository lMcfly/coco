<script lang="ts">
  // Restauration d'une sauvegarde (code ou fichier) : Réglages et premier lancement.
  import { app } from '../../app/app.svelte';
  import { importBackup } from '../../storage/backup';
  import Button from '../common/Button.svelte';
  import Sheet from '../common/Sheet.svelte';

  let { onclose, ondone }: { onclose: () => void; ondone: () => void } = $props();

  let text = $state('');
  let error = $state('');

  async function readFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (file) text = await file.text();
  }

  // Collage d'un geste (l'iPhone demande « Coller ») ; sinon collage manuel dans le champ.
  const canPaste = typeof navigator.clipboard?.readText === 'function';
  async function paste() {
    try {
      text = (await navigator.clipboard.readText()).trim();
      error = '';
    } catch {
      error = 'Collage refusé : appuie longuement dans le champ puis « Coller ».';
    }
  }

  function restore() {
    try {
      if (!app.restore(importBackup(text))) {
        error = 'Impossible d’enregistrer sur ce téléphone (stockage plein ou bloqué).';
        return;
      }
      ondone();
    } catch (e) {
      error = (e as Error).message;
    }
  }
</script>

<Sheet {onclose} label="Restaurer ma progression">
  <div class="import">
    <h2>Restaurer une sauvegarde</h2>
    <p class="soft">⚠️ Remplace la progression actuelle de ce téléphone.</p>
    {#if canPaste}<Button variant="soft" onclick={paste}>Coller mon code</Button>{/if}
    <textarea bind:value={text} rows="4" placeholder="Colle ton code COCO1.…"></textarea>
    <label class="file">
      ou choisir un fichier
      <input type="file" accept="application/json,.json" onchange={readFile} />
    </label>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <Button size="lg" disabled={!text.trim()} onclick={restore}>Restaurer</Button>
  </div>
</Sheet>

<style>
  .import {
    display: grid;
    gap: var(--sp-3);
  }
  h2,
  p {
    margin: 0;
  }
  h2 {
    font-size: var(--fs-md);
  }
  .soft {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  textarea {
    min-height: 48px;
    padding: var(--sp-2) var(--sp-3);
    border: 2px solid var(--c-decor-soft);
    border-radius: var(--radius-md);
    background: var(--c-bg);
    color: var(--c-text);
  }
  .file {
    display: grid;
    gap: var(--sp-1);
    color: var(--c-text-soft);
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  .error {
    color: var(--c-error);
    font-weight: var(--fw-bold);
  }
</style>

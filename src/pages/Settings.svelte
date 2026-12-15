<script lang="ts">
  import { app } from '../lib/app/app.svelte';
  import { ENGLISH_LEVEL_NAMES } from '../lib/core/english-test';
  import { ENGLISH_LEVELS } from '../lib/core/themes';
  import { exportBackupCode, exportBackupJson, importBackup } from '../lib/storage/backup';
  import { NAME_MAX_LENGTH, setNotifications, setPlayer } from '../lib/storage/progress';
  import Button from '../lib/ui/common/Button.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import {
    askPermission,
    canNotify,
    isInstalled,
    isIos,
    unsubscribePush,
  } from '../lib/ui/notifications';
  import IosInstallTip from '../lib/ui/onboarding/IosInstallTip.svelte';
  import PushCode from '../lib/ui/settings/PushCode.svelte';

  const player = $derived(app.progress.player);
  let name = $state(app.progress.player?.name ?? '');
  let message = $state('');
  let importOpen = $state(false);
  let importText = $state('');
  let importError = $state('');

  function saveName() {
    const clean = name.trim();
    if (!player || !clean || clean === player.name) return;
    app.update((p) => setPlayer(p, clean, player.englishLevel));
    message = 'Prénom enregistré.';
  }

  function setLevel(level: (typeof ENGLISH_LEVELS)[number]) {
    if (player) app.update((p) => setPlayer(p, player.name, level));
  }

  async function toggleNotifications() {
    const enable = !app.progress.settings.notifications;
    const granted = enable ? await askPermission() : false;
    app.update((p) => setNotifications(p, granted));
    if (enable && !granted) message = 'Autorisation refusée (réglages du téléphone).';
    if (!enable) await unsubscribePush().catch(() => undefined);
  }

  async function copyCode() {
    await navigator.clipboard.writeText(exportBackupCode(app.progress));
    message = 'Code copié ! Garde-le précieusement (notes, mail à toi-même…).';
  }

  function downloadFile() {
    const blob = new Blob([exportBackupJson(app.progress)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `coco-sauvegarde-${app.today}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function readFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (file) importText = await file.text();
  }

  function doImport() {
    try {
      const progress = importBackup(importText);
      app.update(() => progress);
      importOpen = false;
      importText = '';
      importError = '';
      name = progress.player?.name ?? '';
      message = 'Progression restaurée !';
    } catch (error) {
      importError = (error as Error).message;
    }
  }
</script>

<div class="page">
  <PageHeader title="Réglages" onback={() => app.go({ name: 'home' })} />
  <div class="scroll">
    <main>
      {#if message}<p class="toast" role="status">{message}</p>{/if}

      <section>
        <h2>Toi</h2>
        <label for="name">Prénom</label>
        <input id="name" bind:value={name} maxlength={NAME_MAX_LENGTH} onblur={saveName} />
        <p class="label">Niveau d’anglais</p>
        <div class="segmented" role="radiogroup" aria-label="Niveau d’anglais">
          {#each ENGLISH_LEVELS as level (level)}
            <button
              role="radio"
              aria-checked={player?.englishLevel === level}
              onclick={() => setLevel(level)}
            >
              {ENGLISH_LEVEL_NAMES[level]}
            </button>
          {/each}
        </div>
      </section>

      <section>
        <h2>Notifications</h2>
        {#if isIos() && !isInstalled()}
          <IosInstallTip />
        {:else if canNotify()}
          <Button variant="soft" onclick={toggleNotifications}>
            {app.progress.settings.notifications ? 'Désactiver' : 'Activer'} les notifications
          </Button>
          {#if app.progress.settings.notifications}<PushCode />{/if}
        {:else}
          <p class="soft">Ce navigateur ne gère pas les notifications.</p>
        {/if}
      </section>

      <section>
        <h2>Sauvegarder ma progression</h2>
        <p class="soft">
          Ta progression vit sur ce téléphone. Sauvegarde-la pour la retrouver sur un autre.
        </p>
        <Button variant="soft" onclick={copyCode}>Copier mon code de sauvegarde</Button>
        <Button variant="soft" onclick={downloadFile}>Télécharger un fichier</Button>
        <Button variant="ghost" onclick={() => (importOpen = true)}>
          Restaurer une sauvegarde
        </Button>
      </section>

      <section>
        <h2>Mes routes</h2>
        <Button variant="soft" onclick={() => app.go({ name: 'archive' })}>
          Voir mes anciens mois
        </Button>
      </section>

      <p class="soft small">Coco · fait maison, sans pub ni compte.</p>
    </main>
  </div>
</div>

{#if importOpen}
  <Sheet onclose={() => (importOpen = false)}>
    <div class="import">
      <h2>Restaurer une sauvegarde</h2>
      <p class="soft">⚠️ Remplace la progression actuelle de ce téléphone.</p>
      <textarea bind:value={importText} rows="4" placeholder="Colle ton code COCO1.…"></textarea>
      <label class="file">
        ou choisir un fichier
        <input type="file" accept="application/json,.json" onchange={readFile} />
      </label>
      {#if importError}<p class="error" role="alert">{importError}</p>{/if}
      <Button size="lg" disabled={!importText.trim()} onclick={doImport}>Restaurer</Button>
    </div>
  </Sheet>
{/if}

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  main {
    display: grid;
    gap: var(--sp-4);
    padding: 0 var(--sp-4) var(--sp-6);
    max-width: 560px;
    margin: 0 auto;
  }
  section {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
  }
  h2,
  p {
    margin: 0;
  }
  h2 {
    font-size: var(--fs-md);
  }
  label,
  .label {
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  input:not([type='file']),
  textarea {
    min-height: 48px;
    padding: var(--sp-2) var(--sp-3);
    border: 2px solid var(--c-decor-soft);
    border-radius: var(--radius-md);
    background: var(--c-bg);
    color: var(--c-text);
  }
  .segmented {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
  }
  .segmented button {
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--c-text);
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
    transition: background var(--dur-base);
  }
  .segmented button[aria-checked='true'] {
    background: var(--c-accent);
    color: var(--c-accent-text);
  }
  .soft {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .small {
    text-align: center;
  }
  .toast {
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-success-bg);
    color: var(--c-success);
    font-weight: var(--fw-bold);
  }
  .import {
    display: grid;
    gap: var(--sp-3);
  }
  .file {
    display: grid;
    gap: var(--sp-1);
    color: var(--c-text-soft);
  }
  .error {
    color: var(--c-error);
    font-weight: var(--fw-bold);
  }
</style>

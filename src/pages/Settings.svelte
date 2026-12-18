<script lang="ts">
  import { toast } from '../lib/ui/toast/toasts.svelte';
  import { install } from '../lib/ui/install.svelte';
  import { app } from '../lib/app/app.svelte';
  import { ENGLISH_LEVEL_NAMES } from '../lib/core/english-test';
  import { ENGLISH_LEVELS } from '../lib/core/themes';
  import { exportBackupCode, exportBackupJson } from '../lib/storage/backup';
  import { NAME_MAX_LENGTH, setNotifications, setPlayer } from '../lib/storage/progress';
  import Button from '../lib/ui/common/Button.svelte';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import {
    askPermission,
    canNotify,
    isInstalled,
    isIos,
    unsubscribePush,
  } from '../lib/ui/notifications';
  import IosInstallTip from '../lib/ui/onboarding/IosInstallTip.svelte';
  import PushCode from '../lib/ui/settings/PushCode.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import RestoreSheet from '../lib/ui/settings/RestoreSheet.svelte';
  import RescueCopies from '../lib/ui/settings/RescueCopies.svelte';
  import { listRescueCopies } from '../lib/storage/rescue';
  import ComfortSettings from '../lib/ui/settings/ComfortSettings.svelte';
  import { screenInfo } from '../lib/ui/viewport';
  import IconUpdateSheet from '../lib/ui/settings/IconUpdateSheet.svelte';

  const player = $derived(app.progress.player);
  let name = $state(app.progress.player?.name ?? '');
  let importOpen = $state(false);
  const TABS = [
    { id: 'profil', label: 'Profil' },
    { id: 'apparence', label: 'Style' },
    { id: 'sauvegarde', label: 'Sauvegarde' },
  ] as const;
  let tab = $state<(typeof TABS)[number]['id']>('profil');
  let resetOpen = $state(false);
  const hasRescue = listRescueCopies(localStorage).length > 0;

  function saveName() {
    const clean = name.trim();
    if (!player || !clean || clean === player.name) return;
    app.update((p) => setPlayer(p, clean, player.englishLevel));
  }

  function setLevel(level: (typeof ENGLISH_LEVELS)[number]) {
    if (player) app.update((p) => setPlayer(p, player.name, level));
  }

  async function toggleNotifications() {
    const enable = !app.progress.settings.notifications;
    const granted = enable ? await askPermission() : false;
    app.update((p) => setNotifications(p, granted));
    if (enable && !granted)
      void toast('Autorisation refusée (réglages du téléphone).', { kind: 'error' });
    if (!enable) await unsubscribePush().catch(() => undefined);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(exportBackupCode(app.progress));
      void toast('Code copié ! Garde-le précieusement.', { kind: 'success', icon: '📋' });
    } catch {
      void toast('Copie impossible ici : utilise « Télécharger un fichier ».', { kind: 'error' });
    }
  }

  function downloadFile() {
    const blob = new Blob([exportBackupJson(app.progress)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `coco-sauvegarde-${app.today}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  let iconGuide = $state(false);

  function restored() {
    importOpen = false;
    name = app.progress.player?.name ?? '';
    void toast('Progression restaurée !', { kind: 'success', icon: '🪙' });
  }
</script>

<div class="page">
  <PageHeader title="Réglages" />
  <div class="scroll">
    <main>
      {#if tab === 'profil'}
        <section>
          <h2>Toi</h2>
          <label for="name">Prénom</label>
          <input
            id="name"
            bind:value={name}
            maxlength={NAME_MAX_LENGTH}
            oninput={saveName}
            onblur={saveName}
            enterkeyhint="done"
          />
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

        {#if install.available}
          <section>
            <h2>Installer Coco</h2>
            <Button onclick={() => install.prompt()}>📲 Mettre Coco sur l’écran d’accueil</Button>
          </section>
        {/if}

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

        {#if isIos() && isInstalled()}
          <section>
            <h2>Icône de l’app</h2>
            <Button variant="soft" onclick={() => (iconGuide = true)}>
              Mettre la nouvelle icône
            </Button>
          </section>
        {/if}
      {:else if tab === 'apparence'}
        <ComfortSettings />
      {:else}
        {#if hasRescue}
          <section>
            <h2>Copies de secours</h2>
            <RescueCopies ondone={() => (name = app.progress.player?.name ?? name)} />
          </section>
        {/if}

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
          <h2>Supprimer ma progression</h2>
          <p class="soft">
            Efface tout sur ce téléphone (pièces, séries, coffres, copies de secours).
          </p>
          <Button variant="ghost" onclick={() => (resetOpen = true)}>
            Supprimer ma progression
          </Button>
        </section>

        <p class="soft small">Coco · fait maison, sans pub ni compte.</p>
        <p class="soft small diag">{screenInfo()}</p>
      {/if}
    </main>
  </div>
  <ActionBar onback={() => app.go({ name: 'home' })}>
    <div class="segmented tabs" role="tablist" aria-label="Rubriques">
      {#each TABS as t (t.id)}
        <button role="tab" aria-selected={tab === t.id} onclick={() => (tab = t.id)}>
          {t.label}
        </button>
      {/each}
    </div>
  </ActionBar>
</div>

{#if importOpen}
  <RestoreSheet onclose={() => (importOpen = false)} ondone={restored} />
{/if}

{#if resetOpen}
  <Sheet onclose={() => (resetOpen = false)} label="Tout effacer">
    <div class="reset">
      <h2>Tout effacer ?</h2>
      <p class="soft">
        Ta progression sera supprimée de ce téléphone. C’est définitif, sauf si tu as gardé un code
        de sauvegarde.
      </p>
      <Button size="lg" onclick={() => (resetOpen = false)}>Non, je garde tout</Button>
      <Button variant="ghost" onclick={() => app.reset()}>Oui, tout effacer</Button>
    </div>
  </Sheet>
{/if}

{#if iconGuide}<IconUpdateSheet onclose={() => (iconGuide = false)} />{/if}

<style>
  .diag {
    opacity: 0.6;
    font-size: 0.75rem;
  }
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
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
  input:not([type='file']) {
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
  .tabs {
    background: var(--c-surface);
    box-shadow: 0 0 0 1px var(--c-hairline);
  }
  .tabs button {
    min-height: 48px;
    padding-inline: 2px;
  }
  .tabs button[aria-selected='true'],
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
  .reset {
    display: grid;
    gap: var(--sp-3);
    text-align: center;
  }
</style>

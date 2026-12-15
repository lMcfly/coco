<script lang="ts">
  // Abonnement aux notifications (SPEC §10) : inscription automatique sur le relais ;
  // si le relais est injoignable, le code reste affiché pour le secret PUSH_SUBSCRIPTIONS.
  import { onMount } from 'svelte';
  import Button from '../common/Button.svelte';
  import { subscribePush, VAPID_PUBLIC_KEY } from '../notifications';

  let code = $state('');
  let status = $state<'loading' | 'ready' | 'registered' | 'no-key' | 'error'>('loading');
  let copied = $state(false);

  onMount(async () => {
    if (!VAPID_PUBLIC_KEY) {
      status = 'no-key';
      return;
    }
    try {
      const setup = await subscribePush();
      code = setup.code;
      status = setup.registered ? 'registered' : 'ready';
    } catch {
      status = 'error';
    }
  });

  let box = $state<HTMLTextAreaElement>();

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch {
      // Presse-papiers refusé : on sélectionne le code pour une copie manuelle.
      box?.select();
    }
  }
</script>

<div class="push">
  {#if status === 'loading'}
    <p>Préparation de l’abonnement…</p>
  {:else if status === 'no-key'}
    <p>Notifications autorisées. L’envoi n’est pas encore configuré (clés VAPID à ajouter).</p>
  {:else if status === 'registered'}
    <p class="ok">✓ Ce téléphone recevra le rappel de Coco chaque matin à 9h.</p>
  {:else if status === 'error'}
    <p>Impossible de créer l’abonnement sur cet appareil. Réessaie plus tard.</p>
  {:else}
    <p>
      Dernière étape : copie ce code et colle-le dans le secret GitHub
      <code>PUSH_SUBSCRIPTIONS</code> (format : <code>[code1, code2]</code> pour 2 téléphones).
    </p>
    <textarea
      bind:this={box}
      class="code"
      readonly
      rows="4"
      aria-label="Code d’abonnement"
      onfocus={(e) => e.currentTarget.select()}>{code}</textarea
    >
    <Button variant="soft" onclick={copy}>{copied ? 'Code copié ✓' : 'Copier le code'}</Button>
  {/if}
</div>

<style>
  .code {
    width: 100%;
    resize: none;
    font:
      0.72rem/1.4 ui-monospace,
      monospace;
    padding: var(--sp-2);
    border-radius: 12px;
    border: 1px solid var(--c-hairline);
    background: var(--surface-raised);
    color: var(--c-text);
    word-break: break-all;
    user-select: text;
    -webkit-user-select: text;
  }
  .ok {
    font-weight: 600;
  }
  .push {
    display: grid;
    gap: var(--sp-2);
  }
  p {
    margin: 0;
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  code {
    font-size: 0.9em;
    word-break: break-all;
  }
</style>

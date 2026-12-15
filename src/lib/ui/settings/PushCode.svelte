<script lang="ts">
  // Code d'abonnement aux notifications (SPEC §10) : pas de serveur, donc l'appareil
  // affiche son abonnement, que l'on colle dans le secret GitHub PUSH_SUBSCRIPTIONS.
  import { onMount } from 'svelte';
  import Button from '../common/Button.svelte';
  import { pushSubscriptionCode, VAPID_PUBLIC_KEY } from '../notifications';

  let code = $state('');
  let status = $state<'loading' | 'ready' | 'no-key' | 'error'>('loading');
  let copied = $state(false);

  onMount(async () => {
    if (!VAPID_PUBLIC_KEY) {
      status = 'no-key';
      return;
    }
    try {
      code = await pushSubscriptionCode();
      status = 'ready';
    } catch {
      status = 'error';
    }
  });

  async function copy() {
    await navigator.clipboard.writeText(code);
    copied = true;
  }
</script>

<div class="push">
  {#if status === 'loading'}
    <p>Préparation de l’abonnement…</p>
  {:else if status === 'no-key'}
    <p>Notifications autorisées. L’envoi n’est pas encore configuré (clés VAPID à ajouter).</p>
  {:else if status === 'error'}
    <p>Impossible de créer l’abonnement sur cet appareil. Réessaie plus tard.</p>
  {:else}
    <p>
      Dernière étape : copie ce code et colle-le dans le secret GitHub
      <code>PUSH_SUBSCRIPTIONS</code> (format : <code>[code1, code2]</code> pour 2 téléphones).
    </p>
    <Button variant="soft" onclick={copy}>{copied ? 'Code copié ✓' : 'Copier le code'}</Button>
  {/if}
</div>

<style>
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

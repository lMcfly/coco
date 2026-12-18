<script lang="ts">
  // Menu de l'accueil : apprendre, progresser, réglages.
  import { app, type Screen } from '../../app/app.svelte';
  import Sheet from '../common/Sheet.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const ITEMS: { icon: string; label: string; hint: string; to: Screen }[] = [
    { icon: '🎯', label: 'Révision', hint: 'Rejoue tes erreurs', to: { name: 'revision' } },
    { icon: '📒', label: 'Mon carnet', hint: 'Tout ce que tu as appris', to: { name: 'notebook' } },
    { icon: '📊', label: 'Statistiques', hint: 'Tes chiffres', to: { name: 'stats' } },
    { icon: '🏆', label: 'Classement', hint: 'Toi contre tes amis', to: { name: 'ranking' } },
    { icon: '🏅', label: 'Succès', hint: 'Tes médailles', to: { name: 'achievements' } },
    { icon: '🗺️', label: 'Mes routes', hint: 'Les mois passés', to: { name: 'archive' } },
    { icon: '⚙️', label: 'Réglages', hint: 'Sons, texte, sauvegarde', to: { name: 'settings' } },
  ];
</script>

<Sheet {onclose} label="Menu">
  <nav aria-label="Menu">
    {#each ITEMS as item, i (item.label)}
      <button onclick={() => app.go(item.to)} style:animation-delay="{i * 35}ms">
        <span class="icon" aria-hidden="true">{item.icon}</span>
        <strong>{item.label}</strong>
        <small>{item.hint}</small>
      </button>
    {/each}
  </nav>
</Sheet>

<style>
  nav {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-3);
  }
  button {
    display: grid;
    justify-items: start;
    gap: 2px;
    padding: var(--sp-3);
    border: 0;
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 5%, transparent);
    color: var(--c-text);
    text-align: left;
    animation: pop var(--dur-slow) var(--ease-out) both;
    transition: transform var(--dur-fast) var(--ease-out);
  }
  button:active {
    transform: scale(0.96);
  }
  .icon {
    font-size: 1.7rem;
  }
  small {
    color: var(--c-text-soft);
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.96);
    }
  }
</style>

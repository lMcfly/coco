<script lang="ts">
  // Ce qui s'ouvre par-dessus la route : menu, guide « nouvelle icône », succès à fêter.
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import { app } from '../../app/app.svelte';
  import { ACHIEVEMENTS } from '../../core/achievements';
  import { needsIconUpdate } from '../app-icon';
  import { takeNewAchievements } from '../learn/achievements';
  import { DUR, haptic, ms } from '../motion';
  import IconUpdateSheet from '../settings/IconUpdateSheet.svelte';
  import { play } from '../sound/sound';
  import MenuSheet from './MenuSheet.svelte';

  let { menuOpen = $bindable(false), party }: { menuOpen?: boolean; party: boolean } = $props();

  let iconGuide = $state(false);
  let medals = $state<string[]>([]);
  const medal = $derived(ACHIEVEMENTS.find((a) => a.id === medals[0]));

  onMount(() => {
    // Après la fête de la pièce : d'abord les succès, sinon (une fois) le guide d'icône.
    const t = setTimeout(
      () => {
        medals = takeNewAchievements();
        if (medals.length) {
          play('win');
          haptic([20, 50, 20]);
        } else iconGuide = !party && needsIconUpdate();
      },
      party ? 1900 : ms(900) || 1,
    );
    return () => clearTimeout(t);
  });

  $effect(() => {
    if (!medal) return;
    const t = setTimeout(() => (medals = medals.slice(1)), 3200);
    return () => clearTimeout(t);
  });
</script>

{#if menuOpen}<MenuSheet onclose={() => (menuOpen = false)} />{/if}
{#if iconGuide}<IconUpdateSheet onclose={() => (iconGuide = false)} />{/if}

{#if medal}
  {#key medal.id}
    <button
      class="toast"
      transition:fly={{ y: -40, duration: ms(DUR.slow) }}
      onclick={() => app.go({ name: 'achievements' })}
    >
      <span class="medal" aria-hidden="true">{medal.icon}</span>
      <span>
        <small>Succès débloqué !</small>
        <strong>{medal.title}</strong>
      </span>
    </button>
  {/key}
{/if}

<style>
  .toast {
    position: fixed;
    top: calc(var(--safe-t) + 76px);
    left: 50%;
    translate: -50% 0;
    z-index: 30;
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4) var(--sp-2) var(--sp-2);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--c-surface);
    color: var(--c-text);
    box-shadow: var(--shadow-lg);
    text-align: left;
    white-space: nowrap;
  }
  .medal {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 1.6rem;
    background: radial-gradient(circle at 35% 30%, #fff1a8, #f5c542 55%, #b7791f);
    animation: spin 800ms var(--ease-out) both;
  }
  small {
    display: block;
    color: var(--c-text-soft);
  }
  @keyframes spin {
    from {
      transform: rotateY(540deg) scale(0.4);
    }
  }
</style>

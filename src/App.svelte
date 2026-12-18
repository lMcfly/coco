<script lang="ts">
  import type { Component } from 'svelte';
  import { fly } from 'svelte/transition';
  import { app } from './lib/app/app.svelte';
  import { DUR, ms } from './lib/ui/motion';
  import Archive from './pages/Archive.svelte';
  import Home from './pages/Home.svelte';
  import MonthView from './pages/MonthView.svelte';
  import Onboarding from './pages/Onboarding.svelte';
  import Quiz from './pages/Quiz.svelte';
  import Recap from './pages/Recap.svelte';
  import Result from './pages/Result.svelte';
  import Settings from './pages/Settings.svelte';
  import Revision from './pages/Revision.svelte';
  import Notebook from './pages/Notebook.svelte';
  import Stats from './pages/Stats.svelte';
  import Achievements from './pages/Achievements.svelte';
  import Ranking from './pages/Ranking.svelte';
  import { initSkin } from './lib/ui/skin';
  import { unlockedIds } from './lib/core/achievements';
  import { currentStats, extraOf } from './lib/ui/learn/achievements';
  import Bonus from './pages/Bonus.svelte';
  import Toaster from './lib/ui/toast/Toaster.svelte';
  import { hasViewTransitions } from './lib/ui/view-transition';

  // Avec View Transitions, c'est le navigateur qui anime le changement d'écran.
  const vt = hasViewTransitions();

  // Page de démo interne : jamais incluse dans le build de production.
  let DevPage = $state<Component | null>(null);
  if (import.meta.env.DEV && location.hash === '#/dev/coco') {
    void import('./pages/dev/DevCoco.svelte').then((m) => (DevPage = m.default));
  } else if (import.meta.env.DEV && location.hash.startsWith('#/dev/icon')) {
    void import('./pages/dev/DevIcon.svelte').then((m) => (DevPage = m.default));
  } else {
    app.init();
  }

  // Couleurs du thème du mois sur toute l'app.
  $effect(() => {
    if (DevPage) return;
    if (app.theme) document.documentElement.dataset.theme = app.theme;
    else delete document.documentElement.dataset.theme;
    // Ambiance choisie (si débloquée) ; met aussi la barre Android à la couleur du fond.
    initSkin(app.progress.player ? unlockedIds(currentStats(), extraOf()).length : 0);
  });

  const screenKey = $derived(JSON.stringify(app.screen));
</script>

{#if DevPage}
  <DevPage />
{:else}
  {#key screenKey}
    <div class="screen" in:fly={{ y: 14, duration: vt ? 0 : ms(DUR.slow), opacity: 0 }}>
      {#if app.screen.name === 'onboarding'}
        <Onboarding />
      {:else if app.screen.name === 'quiz'}
        <Quiz date={app.screen.date} repair={app.screen.repair} />
      {:else if app.screen.name === 'result'}
        <Result {...app.screen} />
      {:else if app.screen.name === 'settings'}
        <Settings />
      {:else if app.screen.name === 'archive'}
        <Archive />
      {:else if app.screen.name === 'month'}
        <MonthView month={app.screen.month} />
      {:else if app.screen.name === 'recap'}
        <Recap month={app.screen.month} />
      {:else if app.screen.name === 'revision'}
        <Revision />
      {:else if app.screen.name === 'notebook'}
        <Notebook />
      {:else if app.screen.name === 'stats'}
        <Stats />
      {:else if app.screen.name === 'achievements'}
        <Achievements />
      {:else if app.screen.name === 'ranking'}
        <Ranking />
      {:else if app.screen.name === 'bonus'}
        <Bonus />
      {:else}
        <Home />
      {/if}
    </div>
  {/key}
  <Toaster />
{/if}

<style>
  .screen {
    height: 100%;
  }
</style>

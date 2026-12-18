<script lang="ts">
  // Ce qui s'ouvre par-dessus la route : menu, guide « nouvelle icône », succès à fêter.
  import { onMount } from 'svelte';
  import { app } from '../../app/app.svelte';
  import { ACHIEVEMENTS } from '../../core/achievements';
  import { needsIconUpdate } from '../app-icon';
  import { takeNewAchievements } from '../learn/achievements';
  import { haptic, ms } from '../motion';
  import { toast } from '../toast/toasts.svelte';
  import { install } from '../install.svelte';
  import { lastWeekSummary, weekLine } from '../../core/week';
  import { loadPrefs, updatePrefs } from '../../storage/prefs';
  import IconUpdateSheet from '../settings/IconUpdateSheet.svelte';
  import { play } from '../sound/sound';
  import MenuSheet from './MenuSheet.svelte';

  let { menuOpen = $bindable(false), party }: { menuOpen?: boolean; party: boolean } = $props();

  let iconGuide = $state(false);

  onMount(() => {
    // Après la fête de la pièce : d'abord les succès, sinon (une fois) le guide d'icône.
    const t = setTimeout(
      () => {
        const medals = takeNewAchievements();
        if (medals.length) {
          play('win');
          haptic([20, 50, 20]);
          showMedals(medals);
        } else iconGuide = !party && needsIconUpdate();
        showWeek();
      },
      party ? 1900 : ms(900) || 1,
    );
    return () => clearTimeout(t);
  });

  // Android : « Installer Coco », proposé à un joueur qui revient (au plus 1 fois / semaine).
  $effect(() => {
    if (install.available && !party)
      install.suggest(Object.keys(app.progress.days).length, app.today);
  });

  /** Le lundi : bilan de la semaine passée (une fois). */
  function showWeek() {
    const week = lastWeekSummary(app.progress.days, app.today);
    if (!week || loadPrefs(localStorage).weekSeen === week.monday) return;
    updatePrefs(localStorage, { weekSeen: week.monday });
    void toast(weekLine(week), {
      label: 'Ta semaine',
      icon: '📅',
      duration: 6000,
      onclick: () => app.go({ name: 'stats' }),
    });
  }

  /** Chaque succès arrive dans la pile, un peu après le précédent. */
  function showMedals(ids: string[]) {
    ids.forEach((id, i) => {
      const medal = ACHIEVEMENTS.find((a) => a.id === id);
      if (!medal) return;
      setTimeout(() => {
        void toast(medal.title, {
          label: 'Succès débloqué !',
          icon: medal.icon,
          kind: 'medal',
          duration: 3600,
          onclick: () => app.go({ name: 'achievements' }),
        });
      }, i * 450);
    });
  }
</script>

{#if menuOpen}<MenuSheet onclose={() => (menuOpen = false)} />{/if}
{#if iconGuide}<IconUpdateSheet onclose={() => (iconGuide = false)} />{/if}

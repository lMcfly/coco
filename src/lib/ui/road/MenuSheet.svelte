<script lang="ts">
  // Menu de l'accueil : un en-tête « toi » (série, pièces, succès) puis une liste claire,
  // chaque ligne avec son info du moment. Tient sur un écran, sans défiler.
  import { app, type Screen } from '../../app/app.svelte';
  import { ACHIEVEMENTS, unlockedIds } from '../../core/achievements';
  import { rankCardOf, ranking } from '../../core/ranking';
  import { computeStreak } from '../../core/streak';
  import Coco from '../coco/Coco.svelte';
  import Sheet from '../common/Sheet.svelte';
  import { currentStats, extraOf } from '../learn/achievements';
  import { loadFriends } from '../learn/friends';

  let { onclose }: { onclose: () => void } = $props();

  type Item = { icon: string; label: string; hint: string; value?: string; to: Screen };

  const name = app.progress.player?.name ?? 'toi';
  const stats = currentStats();
  const won = unlockedIds(stats, extraOf()).length;
  const me = rankCardOf(name, app.progress.days, app.today);
  const rows = ranking(me, loadFriends(), 'week');
  const myRank = rows.find((r) => r.me)?.rank ?? 1;
  const streak = computeStreak(app.progress.days, app.today).current;

  const GROUPS: { title: string; items: Item[]; row?: boolean }[] = [
    {
      title: 'Apprendre',
      items: [
        { icon: '🎯', label: 'Révision', hint: 'Rejoue tes erreurs', to: { name: 'revision' } },
        {
          icon: '📒',
          label: 'Mon carnet',
          hint: 'Tout ce que tu as appris',
          value: `${stats.days * 5}`,
          to: { name: 'notebook' },
        },
      ],
    },
    {
      title: 'Progresser',
      items: [
        {
          icon: '🏆',
          label: 'Classement',
          hint: rows.length > 1 ? 'Cette semaine' : 'Défie un ami',
          value: rows.length > 1 ? `${myRank === 1 ? '1er' : `${myRank}e`} / ${rows.length}` : '',
          to: { name: 'ranking' },
        },
        {
          icon: '📊',
          label: 'Statistiques',
          hint: 'Bonnes réponses',
          value: `${Math.round(stats.rate * 100)} %`,
          to: { name: 'stats' },
        },
        {
          icon: '🏅',
          label: 'Succès',
          hint: 'Tes médailles',
          value: `${won}/${ACHIEVEMENTS.length}`,
          to: { name: 'achievements' },
        },
      ],
    },
    {
      title: 'Plus',
      row: true,
      items: [
        { icon: '🗺️', label: 'Mes routes', hint: 'Les mois passés', to: { name: 'archive' } },
        {
          icon: '⚙️',
          label: 'Réglages',
          hint: 'Profil, couleurs, sauvegarde',
          to: { name: 'settings' },
        },
      ],
    },
  ];
</script>

<Sheet {onclose} label="Menu">
  <div class="me">
    <Coco emotion="happy" theme={app.theme} size={46} />
    <div>
      <strong>Salut {name} !</strong>
      <p class="chips">
        <span>🔥 {streak} j</span>
        <span>🪙 {me.coins} ce mois</span>
        <span>🏅 {won}</span>
      </p>
    </div>
  </div>

  <nav aria-label="Menu">
    {#each GROUPS as group, g (group.title)}
      <h2>{group.title}</h2>
      <ul class:row={group.row}>
        {#each group.items as item, i (item.label)}
          <li style:animation-delay="{(g * 3 + i) * 30}ms">
            <button onclick={() => app.go(item.to)}>
              <span class="icon" aria-hidden="true">{item.icon}</span>
              <span class="text">
                <strong>{item.label}</strong>
                {#if !group.row}<small>{item.hint}</small>{/if}
              </span>
              {#if item.value}<span class="value">{item.value}</span>{/if}
              {#if !group.row}<span class="chev" aria-hidden="true">›</span>{/if}
            </button>
          </li>
        {/each}
      </ul>
    {/each}
  </nav>
</Sheet>

<style>
  .me {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-1) var(--sp-3);
    margin-bottom: var(--sp-1);
    border-radius: var(--radius-lg);
    background: color-mix(in srgb, var(--c-accent) 12%, transparent);
  }
  .me strong {
    font-size: var(--fs-lg);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1);
    margin: 4px 0 0;
  }
  .chips span {
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: var(--c-surface);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
  }
  h2 {
    margin: var(--sp-2) 0 4px var(--sp-1);
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: color-mix(in srgb, var(--c-text) 5%, transparent);
  }
  ul.row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-2);
    background: none;
  }
  ul.row li {
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 5%, transparent);
  }
  ul.row strong {
    white-space: nowrap;
    font-size: var(--fs-sm);
  }
  ul.row li + li {
    border-top: 0;
  }
  li {
    animation: in var(--dur-slow) var(--ease-out) both;
  }
  li + li {
    border-top: 1px solid var(--c-hairline);
  }
  button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: 48px;
    padding: var(--sp-1) var(--sp-3);
    border: 0;
    background: none;
    color: var(--c-text);
    font: inherit;
    text-align: left;
    transition: background var(--dur-fast);
  }
  button:active {
    background: color-mix(in srgb, var(--c-text) 8%, transparent);
  }
  .icon {
    flex: none;
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    background: var(--c-surface);
    font-size: 1.2rem;
    box-shadow: var(--shadow-sm);
  }
  .text {
    flex: 1;
    display: grid;
    min-width: 0;
  }
  small {
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
  }
  .value {
    padding: 2px 10px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-accent) 16%, transparent);
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    white-space: nowrap;
  }
  .chev {
    color: var(--c-text-soft);
    font-size: 1.4rem;
    line-height: 1;
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    li {
      animation: none;
    }
  }
</style>

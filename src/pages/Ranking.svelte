<script lang="ts">
  import { toast } from '../lib/ui/toast/toasts.svelte';
  // Classement du mois entre amis : chacun colle le message de défi de l'autre (sans serveur).
  import { app } from '../lib/app/app.svelte';
  import { championOf, rankCardOf, ranking, scoreOf, type RankPeriod } from '../lib/core/ranking';
  import { addMonths, monthOf } from '../lib/core/dates';
  import Button from '../lib/ui/common/Button.svelte';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';
  import { addFriendFrom, loadFriends, removeFriend } from '../lib/ui/learn/friends';

  let friends = $state(loadFriends());
  let pasting = $state(false);
  let typed = $state('');

  let period = $state<RankPeriod>('week');
  const name = $derived(app.progress.player?.name ?? 'Moi');
  const me = $derived(rankCardOf(name, app.progress.days, app.today));
  const rows = $derived(ranking(me, friends, period));
  const lastMonth = $derived(addMonths(monthOf(app.today), -1));
  const champion = $derived(championOf(lastMonth, name, app.progress.days, friends));
  const MEDALS = ['🥇', '🥈', '🥉'];

  function add(text: string) {
    const card = addFriendFrom(text);
    if (!card) {
      void toast('Pas de classement ici : colle tout le message de défi.', { kind: 'error' });
      return false;
    }
    friends = loadFriends();
    if (card.month === me.month)
      void toast(`${card.name} est dans le classement !`, { kind: 'success', icon: '🏆' });
    else void toast(`Le score de ${card.name} date d’un autre mois.`);
    typed = '';
    pasting = false;
    return true;
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (add(text)) return;
    } catch {
      // Presse-papiers refusé : on passe au champ de saisie.
    }
    pasting = true;
  }
</script>

<div class="page">
  <PageHeader title="Classement" />
  <div class="scroll">
    <main>
      {#if champion}
        <p class="champ">
          👑 Champion de {monthLabel(lastMonth, false)} :
          <strong>{champion.me ? `toi, ${name} !` : champion.card.name}</strong>
        </p>
      {/if}
      <div class="tabs" role="tablist" aria-label="Période">
        <button role="tab" aria-selected={period === 'week'} onclick={() => (period = 'week')}>
          Cette semaine
        </button>
        <button role="tab" aria-selected={period === 'month'} onclick={() => (period = 'month')}>
          {monthLabel(me.month, false)}
        </button>
      </div>
      <ol>
        {#each rows as row, i (period + row.card.name + row.me)}
          <li class:me={row.me} style:animation-delay="{i * 60}ms">
            <span class="rank" aria-label="Rang {row.rank}">
              {MEDALS[row.rank - 1] ?? row.rank}
            </span>
            <span class="who">
              <strong>{row.me ? `${row.card.name} (toi)` : row.card.name}</strong>
              <small>🪙 {row.card.coins} · 🔥 {row.card.streak}</small>
            </span>
            <span class="pts"><strong>{scoreOf(row.card, period)}</strong> pts</span>
            {#if !row.me}
              <button
                class="del"
                aria-label="Retirer {row.card.name}"
                onclick={() => (friends = removeFriend(row.card.name))}
              >
                ✕
              </button>
            {/if}
          </li>
        {/each}
      </ol>

      {#if rows.length === 1}
        <div class="alone">
          <Coco emotion="thinking" theme={app.theme} size={80} />
          <p>
            Tout seul en tête, c’est facile ! Après ton quiz, touche « Défier un ami » : ton score
            part avec. Quand ton ami t’envoie le sien, copie son message et colle-le ici.
          </p>
        </div>
      {/if}

      <p class="rule">
        1 bonne réponse = 1 point. À égalité, les pièces dorées départagent. Le premier du mois
        devient champion 👑.
      </p>

      {#if pasting}
        <textarea
          bind:value={typed}
          rows="3"
          placeholder="Colle ici le message de défi de ton ami"
          aria-label="Message de défi"></textarea>
      {/if}
    </main>
  </div>
  <ActionBar onback={() => app.go({ name: 'home' })}>
    {#if pasting}
      <Button size="lg" onclick={() => add(typed)} disabled={!typed.trim()}>Ajouter</Button>
    {:else}
      <Button size="lg" onclick={paste}>📋 Coller un défi</Button>
    {/if}
  </ActionBar>
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
  }
  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4) var(--sp-5);
    max-width: 560px;
    margin: 0 auto;
  }
  .champ {
    margin: 0;
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--coin-gold) 22%, var(--c-surface));
    text-align: center;
    animation: rise var(--dur-slow) var(--ease-out) both;
  }
  .tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-text) 7%, transparent);
  }
  .tabs button {
    min-height: 44px;
    border: 0;
    border-radius: var(--radius-pill);
    background: none;
    color: var(--c-text-soft);
    font: inherit;
    font-weight: var(--fw-bold);
    transition: background var(--dur-fast);
  }
  .tabs button[aria-selected='true'] {
    background: var(--c-surface);
    color: var(--c-text);
    box-shadow: var(--shadow-sm);
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  li {
    display: grid;
    grid-template-columns: 44px 1fr auto auto;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
    animation: rise var(--dur-slow) var(--ease-out) both;
  }
  li.me {
    box-shadow:
      0 0 0 2px var(--c-accent),
      var(--shadow-sm);
  }
  .rank {
    font-size: 1.8rem;
    text-align: center;
    font-weight: var(--fw-bold);
  }
  .who {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .who strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  small,
  .rule {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .pts strong {
    font-size: var(--fs-lg);
  }
  .del {
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--c-text-soft);
    font-size: var(--fs-md);
  }
  .alone {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    text-align: center;
  }
  .alone p,
  .rule {
    margin: 0;
  }
  textarea {
    width: 100%;
    padding: var(--sp-3);
    border: 1px solid var(--c-hairline);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    color: var(--c-text);
    font: inherit;
    user-select: text;
    -webkit-user-select: text;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    li {
      animation: none;
    }
  }
</style>

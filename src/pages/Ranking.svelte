<script lang="ts">
  // Classement du mois entre amis : chacun colle le message de défi de l'autre (sans serveur).
  import { app } from '../lib/app/app.svelte';
  import { rankCardOf, ranking } from '../lib/core/ranking';
  import Button from '../lib/ui/common/Button.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';
  import { addFriendFrom, loadFriends, removeFriend } from '../lib/ui/learn/friends';

  let friends = $state(loadFriends());
  let message = $state('');
  let pasting = $state(false);
  let typed = $state('');

  const me = $derived(rankCardOf(app.progress.player?.name ?? 'Moi', app.progress.days, app.today));
  const rows = $derived(ranking(me, friends));
  const MEDALS = ['🥇', '🥈', '🥉'];

  function add(text: string) {
    const card = addFriendFrom(text);
    if (!card) {
      message = 'Pas de classement dans ce texte. Colle tout le message de défi de ton ami.';
      return false;
    }
    friends = loadFriends();
    message =
      card.month === me.month
        ? `${card.name} est dans le classement !`
        : `Le score de ${card.name} date d’un autre mois.`;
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
  <PageHeader title="Classement" onback={() => app.go({ name: 'home' })} />
  <div class="scroll">
    <main>
      <p class="month">{monthLabel(me.month)}</p>
      <ol>
        {#each rows as row, i (row.card.name + row.me)}
          <li class:me={row.me} style:animation-delay="{i * 60}ms">
            <span class="rank" aria-label="Rang {row.rank}">
              {MEDALS[row.rank - 1] ?? row.rank}
            </span>
            <span class="who">
              <strong>{row.me ? `${row.card.name} (toi)` : row.card.name}</strong>
              <small>🪙 {row.card.coins} · 🔥 {row.card.streak}</small>
            </span>
            <span class="pts"><strong>{row.card.points}</strong> pts</span>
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

      <p class="rule">1 bonne réponse = 1 point. À égalité, les pièces dorées départagent.</p>

      {#if pasting}
        <textarea
          bind:value={typed}
          rows="3"
          placeholder="Colle ici le message de défi de ton ami"
          aria-label="Message de défi"></textarea>
        <Button onclick={() => add(typed)} disabled={!typed.trim()}>Ajouter</Button>
      {:else}
        <Button onclick={paste}>Coller le défi d’un ami</Button>
      {/if}
      {#if message}<p class="msg" role="status">{message}</p>{/if}
    </main>
  </div>
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4) var(--sp-5);
    max-width: 560px;
    margin: 0 auto;
  }
  .month {
    margin: 0;
    color: var(--c-text-soft);
    text-transform: capitalize;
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
  .rule,
  .msg {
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
  .rule,
  .msg {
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

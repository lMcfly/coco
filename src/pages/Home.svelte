<script lang="ts">
  import RescueCopies from '../lib/ui/settings/RescueCopies.svelte';
  import { onMount, untrack } from 'svelte';
  import { haptic } from '../lib/ui/motion';
  import { app } from '../lib/app/app.svelte';
  import { CHOOSE_THEME_URL, QUESTIONS_HOUR, QUESTIONS_MINUTE } from '../lib/app/config';
  import { buildChests } from '../lib/core/chests';
  import { addDays, isParisTimeReached, monthOf } from '../lib/core/dates';
  import { canRepair, repairDaysLeft } from '../lib/core/repair';
  import { buildRoad, monthScore, type Coin } from '../lib/core/road';
  import { computeStreak } from '../lib/core/streak';
  import { needsNextThemeReminder, THEME_NAMES } from '../lib/core/themes';
  import { fetchQuestions } from '../lib/data/questions';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import type { Emotion } from '../lib/ui/coco/types';
  import Road from '../lib/ui/road/Road.svelte';
  import { longDate } from '../lib/ui/format';

  // Retour d'un quiz gagné : la pièce fait sa pirouette, Coco saute de joie, puis on range.
  const party = app.celebrate;
  onMount(() => {
    if (!party) return;
    haptic([15, 80, 15]);
    const t = setTimeout(() => (app.celebrate = null), 1600);
    return () => clearTimeout(t);
  });

  type TodayState = 'loading' | 'ready' | 'sleeping' | 'late' | 'offline' | 'done';

  let todayState = $state<TodayState>('loading');
  let repairCoin = $state<Coin | null>(null);

  const road = $derived(buildRoad(app.month, app.today, app.progress.days));
  const chests = $derived(buildChests(app.month, road));
  const score = $derived(monthScore(road));
  const streak = $derived(computeStreak(app.progress.days, app.today));
  const reminder = $derived(needsNextThemeReminder(app.schedule, app.today));
  const yesterdayMissed = $derived(
    buildRoad(monthOf(addDays(app.today, -1)), app.today, app.progress.days).find(
      (c) => c.date === addDays(app.today, -1),
    )?.status === 'missed',
  );

  $effect(() => {
    const today = app.today;
    if (app.progress.days[today]) {
      todayState = 'done';
      return;
    }
    todayState = 'loading';
    load(today);
  });

  // Questions pas encore là (ou pas de réseau) : on réessaie chaque minute à partir de 8h30,
  // sans recharger l'app ni faire clignoter l'écran.
  $effect(() => {
    const now = app.now; // seule dépendance : une fois par minute
    untrack(() => {
      const waiting = todayState === 'late' || todayState === 'offline';
      const due =
        todayState === 'sleeping' && isParisTimeReached(now, QUESTIONS_HOUR, QUESTIONS_MINUTE);
      if (waiting || due) load(app.today);
    });
  });

  function load(today: string) {
    void fetchQuestions(today).then((r) => {
      if (today !== app.today) return;
      if (r.status === 'ok') todayState = 'ready';
      else if (r.status === 'offline') todayState = 'offline';
      else
        todayState = isParisTimeReached(app.now, QUESTIONS_HOUR, QUESTIONS_MINUTE)
          ? 'late'
          : 'sleeping';
    });
  }

  const emotion = $derived<Emotion>(
    todayState === 'done'
      ? 'sleeping'
      : todayState === 'sleeping'
        ? 'sleeping'
        : todayState === 'ready'
          ? 'happy'
          : 'thinking',
  );
  const phrase = $derived.by(() => {
    const seed = app.today;
    if (todayState === 'done') return pickPhrase('done', seed);
    if (todayState === 'sleeping') return pickPhrase('sleeping', seed);
    if (todayState === 'late') return 'Les questions sont en route… reviens dans un moment !';
    if (todayState === 'offline') return 'Pas de réseau. Je t’attends ici, bien au chaud.';
    if (todayState === 'loading') return '…';
    return yesterdayMissed ? pickPhrase('missed', seed) : pickPhrase('today', seed);
  });

  function onCoin(coin: Coin) {
    if (coin.status === 'today') startToday();
    else if (coin.repairable) repairCoin = coin;
  }

  function startToday() {
    if (todayState === 'ready') app.go({ name: 'quiz', date: app.today, repair: false });
  }

  function startRepair() {
    if (!repairCoin) return;
    const date = repairCoin.date;
    repairCoin = null;
    if (!canRepair(date, app.today, app.progress.days[date])) return; // fenêtre close entre-temps
    app.go({ name: 'quiz', date, repair: true });
  }
</script>

<div class="home">
  <header>
    <div class="streak" aria-label="Série : {streak.current} jours d’affilée">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-5 1-8Z" />
      </svg>
      <strong>{streak.current}</strong>
    </div>
    <div class="title">
      <span class="theme">{app.theme ? THEME_NAMES[app.theme] : 'Coco'}</span>
      <span class="score">{score.won}/{score.elapsed} pièces</span>
    </div>
    <Button variant="ghost" label="Réglages" onclick={() => app.go({ name: 'settings' })}>
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path
          fill="currentColor"
          d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.8 1.7 1L11 21h4l.4-2.6c.6-.2 1.2-.6 1.7-1l2.5 1 2-3.4ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
        />
      </svg>
    </Button>
  </header>

  {#if app.loadIssue === 'corrupt'}
    <div class="banner">
      <p>Ta progression était abîmée : je l’ai mise de côté. Récupère ce qui peut l’être :</p>
      <RescueCopies />
    </div>
  {:else if app.loadIssue === 'newer-version'}
    <p class="banner">Une version plus récente de Coco est en cours d’installation…</p>
  {:else if app.saveFailed}
    <p class="banner">Je n’arrive pas à enregistrer ta progression (stockage plein ?).</p>
  {/if}

  {#if reminder}
    <a class="banner reminder" href={CHOOSE_THEME_URL} target="_blank" rel="noopener">
      {pickPhrase('reminder', app.today)} <span aria-hidden="true">→</span>
    </a>
  {/if}

  <div class="road-area">
    <Road
      coins={road}
      {chests}
      theme={app.theme}
      markerDate={app.today}
      daysLeft={(c) => repairDaysLeft(c.date, app.today, app.progress.days[c.date])}
      {onCoin}
      celebrate={party}
    >
      {#snippet marker()}
        <div class="hop" class:party>
          <Coco emotion={party ? 'very-happy' : emotion} theme={app.theme} size={92} />
        </div>
      {/snippet}
    </Road>
  </div>

  <footer>
    <div class="speech"><Bubble text={phrase} /></div>
    {#if todayState === 'ready'}
      <Button size="lg" onclick={startToday}>Le quiz du jour</Button>
    {:else if todayState === 'done'}
      <Button size="lg" variant="soft" disabled>À demain !</Button>
    {:else}
      <Button size="lg" disabled>Le quiz du jour</Button>
    {/if}
  </footer>
</div>

{#if repairCoin}
  <Sheet onclose={() => (repairCoin = null)}>
    <div class="repair">
      <Coco emotion="thinking" theme={app.theme} size={90} />
      <h2>Réparer la pièce du {longDate(repairCoin.date)} ?</h2>
      <p>{pickPhrase('repair', repairCoin.date)}</p>
      <p class="soft">
        Mêmes questions que ce jour-là. 3 bonnes réponses sur 5 et la pièce redevient dorée.
        {#if repairDaysLeft(repairCoin.date, app.today, app.progress.days[repairCoin.date]) === 0}
          C’est le dernier jour pour la sauver !
        {/if}
      </p>
      <Button size="lg" onclick={startRepair}>Réparer</Button>
      <Button variant="ghost" onclick={() => (repairCoin = null)}>Plus tard</Button>
    </div>
  </Sheet>
{/if}

<style>
  .home {
    height: 100%;
    display: grid;
    grid-template-rows: auto auto auto 1fr auto;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: var(--sp-2) var(--sp-3) var(--sp-1);
    padding: var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-3);
    border-radius: var(--radius-lg);
    background: color-mix(in srgb, var(--c-surface) 72%, transparent);
    -webkit-backdrop-filter: blur(14px) saturate(1.4);
    backdrop-filter: blur(14px) saturate(1.4);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
    position: relative;
    z-index: 2;
  }
  .streak {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    min-width: 64px;
    font-size: var(--fs-lg);
  }
  .streak svg {
    width: 26px;
    height: 26px;
    fill: var(--c-streak);
    filter: drop-shadow(0 0 6px rgb(255 170 0 / 50%));
  }
  .title {
    display: grid;
    text-align: center;
    line-height: var(--lh-tight);
  }
  .theme {
    font-weight: var(--fw-bold);
    font-size: var(--fs-lg);
  }
  .score {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .banner p {
    margin: 0 0 var(--sp-2);
  }
  .banner {
    margin: 0 var(--sp-3) var(--sp-2);
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    color: var(--c-text);
    font-size: var(--fs-sm);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
  }
  .reminder {
    display: block;
    text-decoration: none;
    font-weight: var(--fw-bold);
    border: 2px solid var(--c-accent);
  }
  .road-area {
    min-height: 0;
  }
  .speech {
    display: flex;
    justify-content: center;
    margin-bottom: var(--sp-3);
  }
  .speech :global(.bubble) {
    max-width: 320px;
  }
  footer {
    display: grid;
    padding: var(--sp-3) var(--sp-4) var(--sp-4);
    background: linear-gradient(transparent, color-mix(in srgb, var(--c-bg) 92%, transparent) 35%);
    margin-top: -64px;
    position: relative;
  }
  .repair {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    text-align: center;
  }
  .repair h2 {
    margin: 0;
    font-size: var(--fs-lg);
  }
  .repair p {
    margin: 0;
  }
  .soft {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .hop.party {
    animation: hop var(--dur-slow) var(--ease-bounce) 350ms 2 alternate;
  }
  @keyframes hop {
    to {
      transform: translateY(-18px) rotate(-6deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hop.party {
      animation: none;
    }
  }
</style>

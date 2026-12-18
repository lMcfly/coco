<script lang="ts">
  import RescueCopies from '../lib/ui/settings/RescueCopies.svelte';
  import { onMount, untrack } from 'svelte';
  import { haptic, ms } from '../lib/ui/motion';
  import { play } from '../lib/ui/sound/sound';
  import { setQuizBadge } from '../lib/ui/app-icon';
  import HomeOverlays from '../lib/ui/road/HomeOverlays.svelte';
  import { isSunday } from '../lib/core/learn';
  import { app } from '../lib/app/app.svelte';
  import { CHOOSE_THEME_URL, QUESTIONS_HOUR, QUESTIONS_MINUTE } from '../lib/app/config';
  import { buildChests, CHEST_COINS_NEEDED, CHEST_EVERY } from '../lib/core/chests';
  import { addDays, dayOfMonth, isParisTimeReached, monthOf } from '../lib/core/dates';
  import { canRepair, repairDaysLeft } from '../lib/core/repair';
  import { buildRoad, monthScore, type Coin } from '../lib/core/road';
  import { computeStreak, streakWarning } from '../lib/core/streak';
  import { needsNextThemeReminder, THEME_NAMES } from '../lib/core/themes';
  import { fetchQuestions } from '../lib/data/questions';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import CocoTap from '../lib/ui/road/CocoTap.svelte';
  import { minutesUntilParis, waitLabel } from '../lib/core/dates';
  import Button from '../lib/ui/common/Button.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import type { Emotion } from '../lib/ui/coco/types';
  import Road from '../lib/ui/road/Road.svelte';
  import HomeHeader from '../lib/ui/road/HomeHeader.svelte';
  import { longDate } from '../lib/ui/format';

  // Retour d'un quiz gagné : la pièce fait sa pirouette, Coco saute de joie, puis on range.
  const party = app.celebrate;
  onMount(() => {
    if (!party) return;
    haptic([15, 80, 15]);
    const chime = setTimeout(() => openingChest && play('chest'), ms(450) || 1);
    const t = setTimeout(() => (app.celebrate = null), 1600);
    return () => (clearTimeout(t), clearTimeout(chime));
  });

  /** Le coffre de la semaine s'ouvre si la pièce fêtée est la 5e gagnée de son bloc. */
  const openingChest = $derived.by(() => {
    if (!party) return null;
    const day = dayOfMonth(party);
    const chest = chests.find((c) => day > c.afterDay - CHEST_EVERY && day <= c.afterDay);
    return chest?.status === 'open' && chest.won === CHEST_COINS_NEEDED ? chest.id : null;
  });

  let menuOpen = $state(false);
  // Dimanche, quiz fait : une question bonus de la semaine (une seule tentative).
  const bonusOpen = $derived(
    isSunday(app.today) && app.progress.days[app.today]?.bonus === undefined,
  );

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

  // Pastille sur l'icône tant que le quiz du jour attend.
  $effect(() => setQuizBadge(todayState === 'ready'));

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
  let pokeLine = $state<string | null>(null);
  const phrase = $derived.by(() => {
    const seed = app.today;
    if (todayState === 'done') return pickPhrase('done', seed);
    if (todayState === 'sleeping') return pickPhrase('sleeping', seed);
    if (todayState === 'late') return 'Les questions sont en route… reviens dans un moment !';
    if (todayState === 'offline') return 'Pas de réseau. Je t’attends ici, bien au chaud.';
    if (todayState === 'loading') return '…';
    const danger = streakWarning(streak.current, app.now);
    if (danger) return danger;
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
  <HomeHeader
    streak={streak.current}
    title={app.theme ? THEME_NAMES[app.theme] : 'Coco'}
    won={score.won}
    elapsed={score.elapsed}
    onmenu={() => (menuOpen = true)}
  />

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

  <main class="road-area">
    <Road
      coins={road}
      {chests}
      theme={app.theme}
      markerDate={app.today}
      daysLeft={(c) => repairDaysLeft(c.date, app.today, app.progress.days[c.date])}
      gems={(c) => app.progress.days[c.date]?.bonus === true}
      shinies={(c) => app.progress.days[c.date]?.score === 5}
      {onCoin}
      celebrate={party}
      {openingChest}
    >
      {#snippet marker()}
        <CocoTap {emotion} theme={app.theme} party={!!party} onpoke={(l) => (pokeLine = l)} />
      {/snippet}
    </Road>
  </main>

  <footer>
    <div class="speech"><Bubble text={pokeLine ?? phrase} /></div>
    {#if todayState === 'ready'}
      <Button size="lg" onclick={startToday}>Le quiz du jour</Button>
    {:else if todayState === 'done' && bonusOpen}
      <Button size="lg" onclick={() => app.go({ name: 'bonus' })}>💎 Question bonus</Button>
    {:else if todayState === 'done'}
      <Button size="lg" variant="soft" disabled>
        À demain ! · ⏳ {waitLabel(minutesUntilParis(app.now, QUESTIONS_HOUR, QUESTIONS_MINUTE))}
      </Button>
    {:else}
      <Button size="lg" disabled>Le quiz du jour</Button>
    {/if}
  </footer>
</div>

<HomeOverlays bind:menuOpen party={!!party} />

{#if repairCoin}
  <Sheet onclose={() => (repairCoin = null)} label="Réparer une pièce">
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
    position: relative;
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
    padding: var(--sp-3) var(--sp-4) calc(var(--sp-4) + var(--safe-b));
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
</style>

<script lang="ts">
  // Statistiques : taux de réussite, séries, thèmes, évolution mois par mois.
  import { app } from '../lib/app/app.svelte';
  import { computeStats } from '../lib/core/stats';
  import { THEME_NAMES } from '../lib/core/themes';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';

  const s = $derived(computeStats(app.progress.days, app.schedule, app.today));
  const shortMonth = (month: string) =>
    new Date(`${month}-15T12:00:00Z`).toLocaleDateString('fr-FR', {
      month: 'short',
      timeZone: 'UTC',
    });
  const pct = (rate: number) => `${Math.round(rate * 100)} %`;
  const recent = $derived(s.months.slice(-6));
</script>

<div class="page">
  <PageHeader title="Mes statistiques" />
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="scroll" tabindex="0">
    <main>
      {#if s.days === 0}
        <div class="center">
          <Coco emotion="thinking" theme={app.theme} size={110} />
          <p>Joue ton premier quiz pour voir tes statistiques !</p>
        </div>
      {:else}
        <section class="tiles">
          <div class="tile big"><strong>{pct(s.rate)}</strong><span>de bonnes réponses</span></div>
          <div class="tile"><strong>{s.days}</strong><span>quiz joués</span></div>
          <div class="tile"><strong>{s.won}</strong><span>pièces gagnées</span></div>
          <div class="tile"><strong>{s.bestStreak}</strong><span>meilleure série</span></div>
          <div class="tile"><strong>{s.perfect}</strong><span>sans-faute</span></div>
        </section>

        {#if recent.length}
          <section>
            <h2>Mois par mois</h2>
            <div class="bars" role="img" aria-label="Taux de bonnes réponses des derniers mois">
              {#each recent as m (m.month)}
                <div class="bar">
                  <span class="value">{pct(m.rate)}</span>
                  <span class="fill" style:height="{Math.max(m.rate * 100, 4)}%"></span>
                  <span class="label">{shortMonth(m.month)}</span>
                </div>
              {/each}
            </div>
          </section>
        {/if}

        {#if s.themes.length}
          <section>
            <h2>Par thème</h2>
            <ul class="themes">
              {#each s.themes as t (t.theme)}
                <li>
                  <span class="name">{THEME_NAMES[t.theme]}</span>
                  <span class="track"><span class="in" style:width={pct(t.rate)}></span></span>
                  <span class="num">{pct(t.rate)}</span>
                </li>
              {/each}
            </ul>
          </section>
        {/if}

        {#if s.bestMonth}
          <p class="best">
            🏆 Ton plus beau mois : <strong>{monthLabel(s.bestMonth.month)}</strong>, {s.bestMonth
              .won}
            pièces.
          </p>
        {/if}
      {/if}
    </main>
  </div>
  <ActionBar onback={() => app.go({ name: 'home' })} />
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
  }
  main {
    display: grid;
    gap: var(--sp-5);
    padding: var(--sp-2) var(--sp-4) var(--sp-5);
    max-width: 560px;
    margin: 0 auto;
  }
  .center {
    display: grid;
    justify-items: center;
    gap: var(--sp-3);
    padding-top: 15vh;
    text-align: center;
    color: var(--c-text-soft);
  }
  h2 {
    margin: 0 0 var(--sp-3);
    font-size: var(--fs-md);
  }
  .tiles {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-3);
  }
  .tile {
    display: grid;
    gap: 2px;
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
    animation: rise var(--dur-slow) var(--ease-out) both;
  }
  .tile:nth-child(2) {
    animation-delay: 60ms;
  }
  .tile:nth-child(3) {
    animation-delay: 120ms;
  }
  .tile:nth-child(4) {
    animation-delay: 180ms;
  }
  .tile:nth-child(5) {
    animation-delay: 240ms;
  }
  .tile.big {
    grid-column: 1 / -1;
    text-align: center;
  }
  .tile strong {
    font-family: var(--font-num);
    font-size: var(--fs-xl);
  }
  .tile.big strong {
    font-size: 3rem;
    color: var(--c-accent);
  }
  .tile span {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
  .bars {
    height: 170px;
    display: flex;
    align-items: flex-end;
    gap: var(--sp-2);
  }
  .bar {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
  }
  .fill {
    width: 100%;
    max-width: 44px;
    border-radius: 10px 10px 4px 4px;
    background: linear-gradient(180deg, #ffe27a, #e0a012);
    box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.12);
    transform-origin: bottom;
    animation: grow 600ms var(--ease-out) both;
  }
  @keyframes grow {
    from {
      transform: scaleY(0);
    }
  }
  .value,
  .label {
    font-size: 0.75rem;
    color: var(--c-text-soft);
    font-weight: var(--fw-bold);
  }
  .themes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-3);
  }
  .themes li {
    display: grid;
    grid-template-columns: 7.5rem 1fr 3rem;
    align-items: center;
    gap: var(--sp-2);
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
  }
  .track {
    height: 12px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-text) 8%, transparent);
    overflow: hidden;
  }
  .in {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c-accent);
  }
  .num {
    text-align: right;
  }
  .best {
    margin: 0;
    text-align: center;
  }
</style>

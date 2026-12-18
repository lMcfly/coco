<script lang="ts">
  // Succès : médailles débloquées (brillantes) et à venir (avec l'avancement).
  import { app } from '../lib/app/app.svelte';
  import { ACHIEVEMENTS } from '../lib/core/achievements';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import { currentStats, extraOf } from '../lib/ui/learn/achievements';

  const list = $derived.by(() => {
    const stats = currentStats();
    const extra = extraOf();
    return ACHIEVEMENTS.map((a) => ({ ...a, value: a.progress(stats, extra) }));
  });
  const done = $derived(list.filter((a) => a.value >= 1).length);
</script>

<div class="page">
  <PageHeader title="Succès" />
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="scroll" tabindex="0">
    <main>
      <p class="count"><strong>{done}</strong> / {list.length} débloqués</p>
      <ul>
        {#each list as a, i (a.id)}
          <li class:on={a.value >= 1} style:animation-delay="{i * 40}ms">
            <span class="medal" aria-hidden="true">{a.icon}</span>
            <span class="text">
              <strong>{a.title}</strong>
              <small>{a.hint}</small>
              {#if a.value < 1}
                <span class="track"><span class="in" style:width="{a.value * 100}%"></span></span>
              {/if}
            </span>
          </li>
        {/each}
      </ul>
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
    padding: var(--sp-2) var(--sp-4) var(--sp-5);
    max-width: 560px;
    margin: 0 auto;
  }
  .count {
    margin: 0 0 var(--sp-3);
    color: var(--c-text-soft);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--sp-2);
  }
  li {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: var(--sp-1);
    padding: var(--sp-2) var(--sp-1);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
    text-align: center;
    animation: rise var(--dur-slow) var(--ease-out) both;
  }
  .medal {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 1.5rem;
    background: color-mix(in srgb, var(--c-text) 8%, transparent);
    filter: grayscale(1);
    opacity: 0.45;
  }
  li.on .medal {
    filter: none;
    opacity: 1;
    background: radial-gradient(circle at 35% 30%, #fff1a8, #f5c542 55%, #b7791f);
    box-shadow:
      0 0 0 3px rgb(255 255 255 / 0.35) inset,
      0 6px 16px rgb(183 121 31 / 0.45);
  }
  .text {
    display: grid;
    gap: 2px;
    width: 100%;
  }
  .text strong {
    font-size: var(--fs-sm);
    line-height: 1.15;
  }
  small {
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
    line-height: 1.2;
  }
  .track {
    margin-top: var(--sp-1);
    height: 6px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-text) 8%, transparent);
    overflow: hidden;
  }
  .in {
    display: block;
    height: 100%;
    background: var(--c-accent);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.96);
    }
  }
</style>

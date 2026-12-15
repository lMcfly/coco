<script lang="ts">
  // Rangée de mini-pièces (une par question) : argent à venir, or juste, bronze faux.
  // La pièce en cours pulse. Sert de progression pendant le quiz et de bilan au résultat.
  let {
    results,
    current = -1,
    size = 30,
    stagger = false,
  }: {
    results: readonly (boolean | null)[];
    current?: number;
    size?: number;
    /** Les pièces arrivent l'une après l'autre (écran de résultat). */
    stagger?: boolean;
  } = $props();
  const uid = $props.id();
  const done = $derived(results.filter((r) => r !== null).length);
  const label = $derived(
    current >= 0
      ? `Question ${current + 1} sur ${results.length}`
      : `${results.filter(Boolean).length} bonnes réponses sur ${results.length}`,
  );
  const TINTS = {
    gold: ['#fff3b0', '#ffd23f', '#c98a0c', '#8f5507'],
    bronze: ['#f2d3a4', '#c98f4c', '#8a5a2a', '#5e3f1c'],
    silver: ['#ffffff', '#d5d7de', '#9fa3b0', '#6d717c'],
  } as const;
  const tint = (r: boolean | null) =>
    TINTS[r === true ? 'gold' : r === false ? 'bronze' : 'silver'];
</script>

<div
  class="track"
  class:stagger
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={results.length}
  aria-valuenow={done}
  aria-label={label}
>
  {#each results as r, i (i)}
    {@const t = tint(r)}
    <svg
      viewBox="0 0 40 44"
      width={size}
      height={size * 1.1}
      class:now={i === current}
      class:set={r !== null}
      style:--i={i}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="{uid}-{i}" cx="38%" cy="30%" r="75%">
          <stop offset="0" stop-color={t[0]} />
          <stop offset="0.5" stop-color={t[1]} />
          <stop offset="1" stop-color={t[2]} />
        </radialGradient>
      </defs>
      <circle cx="20" cy="24" r="17" fill={t[3]} />
      <circle cx="20" cy="20" r="17" fill="url(#{uid}-{i})" />
      <circle
        cx="20"
        cy="20"
        r="12.5"
        fill="none"
        stroke="rgb(255 255 255 / 35%)"
        stroke-width="1.5"
      />
      {#if r === true}
        <path
          d="M13 20.5 l5 5 9 -10"
          stroke="#7a4300"
          stroke-width="3.2"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      {:else if r === false}
        <path
          d="M14.5 14.5 l11 11 M25.5 14.5 l-11 11"
          stroke="#4a2c0e"
          stroke-width="3.2"
          stroke-linecap="round"
        />
      {:else}
        <text x="20" y="25.5">{i + 1}</text>
      {/if}
    </svg>
  {/each}
</div>

<style>
  .track {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: 1;
  }
  svg {
    overflow: visible;
    transition: transform var(--dur-base) var(--ease-bounce);
  }
  text {
    font: 800 15px var(--font-num);
    text-anchor: middle;
    fill: rgb(60 62 72 / 55%);
  }
  .now {
    transform: scale(1.22);
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c-accent) 70%, transparent));
    animation: breathe 1.4s var(--ease-in-out) infinite alternate;
  }
  .set {
    animation: land var(--dur-slow) var(--ease-bounce) both;
  }
  .stagger .set {
    animation-delay: calc(500ms + var(--i) * 90ms);
  }
  @keyframes breathe {
    to {
      transform: scale(1.1);
    }
  }
  @keyframes land {
    from {
      transform: scale(0.4) rotateY(180deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    svg {
      animation: none !important;
    }
  }
</style>

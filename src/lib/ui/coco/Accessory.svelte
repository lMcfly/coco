<script lang="ts">
  import type { ThemeId } from '../../core/themes';

  /** Partie dessinée : `back` (derrière le corps), `body`, `face`, `head`, `hand` (main droite). */
  type Part = 'back' | 'body' | 'face' | 'head' | 'hand';
  let { theme, part }: { theme: ThemeId; part: Part } = $props();
</script>

{#if theme === 'anglais'}
  {#if part === 'body'}
    <text class="engraving" x="100" y="170">£</text>
  {:else if part === 'head'}
    <path d="M64 50 Q62 6 100 6 Q138 6 136 50 Z" fill="#23201d" />
    <rect x="63" y="40" width="74" height="8" fill="#8c1c2c" />
    <ellipse cx="100" cy="50" rx="54" ry="9" fill="#151311" />
    <path d="M78 18 Q90 10 104 12" class="shine" />
  {/if}
{:else if theme === 'finance'}
  {#if part === 'body'}
    <path d="M93 148 H107 L104 157 H96 Z" fill="#163d86" />
    <path d="M96 157 H104 L109 184 L100 194 L91 184 Z" fill="#1f56b8" />
    <path d="M97 166 L105 172 M95 176 L106 183" stroke="#f7c331" stroke-width="2" />
  {:else if part === 'face'}
    <g class="glasses">
      <circle cx="78" cy="100" r="13" />
      <circle cx="122" cy="100" r="13" />
      <path d="M91 99 Q100 94 109 99" />
    </g>
  {/if}
{:else if theme === 'culture'}
  {#if part === 'head'}
    <g class="bulb">
      <path
        d="M100 -14 a18 18 0 0 1 10 33 v7 h-20 v-7 a18 18 0 0 1 10 -33 Z"
        fill="#fff4b0"
        stroke="#e0a800"
        stroke-width="3"
      />
      <rect x="91" y="26" width="18" height="9" rx="3" fill="#b8740a" />
      <path d="M95 14 Q100 6 105 14" fill="none" stroke="#e0a800" stroke-width="2.5" />
      <path d="M70 -6 l-9 -6 M130 -6 l9 -6 M66 14 h-11 M134 14 h11" class="ray" />
    </g>
  {/if}
{:else if theme === 'histoire-geo'}
  {#if part === 'head'}
    <path d="M58 52 Q58 4 100 4 Q142 4 142 52 Z" fill="#d9c08a" />
    <path
      d="M100 4 V50 M78 9 Q72 30 74 50 M122 9 Q128 30 126 50"
      stroke="#c2a368"
      stroke-width="2.5"
      fill="none"
    />
    <rect x="57" y="42" width="86" height="7" fill="#7a5a2e" />
    <ellipse cx="100" cy="52" rx="60" ry="9" fill="#c4a46a" />
  {:else if part === 'hand'}
    <g transform="translate(6 12)">
      <circle r="14" fill="#f4efe2" stroke="#8a6a3a" stroke-width="3.5" />
      <path d="M0 -10 L4 0 L0 10 L-4 0 Z" fill="#c8102e" />
      <path d="M0 10 L4 0 L-4 0 Z" fill="#46526b" />
    </g>
  {/if}
{:else if theme === 'francais'}
  {#if part === 'head'}
    <g transform="rotate(-10 96 44)">
      <ellipse cx="96" cy="44" rx="48" ry="15" fill="#1c2a5e" />
      <ellipse cx="96" cy="49" rx="40" ry="6" fill="#14204a" />
      <path
        d="M96 29 q2 -9 8 -10"
        stroke="#1c2a5e"
        stroke-width="4"
        fill="none"
        stroke-linecap="round"
      />
    </g>
  {:else if part === 'hand'}
    <g transform="translate(2 -4) rotate(28)">
      <path
        d="M0 0 C-14 -20 -10 -48 6 -62 C10 -40 8 -16 0 0 Z"
        fill="#fffaf2"
        stroke="#b9a89a"
        stroke-width="2"
      />
      <path d="M0 0 C1 -20 3 -40 6 -62" stroke="#8c2f5c" stroke-width="2" fill="none" />
    </g>
  {/if}
{:else if theme === 'pop'}
  {#if part === 'back'}
    <path
      d="M30 104 Q30 18 100 18 Q170 18 170 104"
      fill="none"
      stroke="#ff5c9f"
      stroke-width="9"
      stroke-linecap="round"
    />
  {:else if part === 'head'}
    <rect x="18" y="88" width="20" height="36" rx="9" fill="#3de0d0" />
    <rect x="162" y="88" width="20" height="36" rx="9" fill="#3de0d0" />
  {:else if part === 'face'}
    <g class="shades">
      <rect x="62" y="88" width="32" height="24" rx="10" />
      <rect x="106" y="88" width="32" height="24" rx="10" />
      <path d="M94 97 H106" stroke="#1b1530" stroke-width="4" />
      <path
        d="M68 94 l8 -3 M112 94 l8 -3"
        stroke="#fff"
        stroke-width="3"
        stroke-linecap="round"
        opacity="0.7"
      />
    </g>
  {/if}
{/if}

<style>
  .engraving {
    font: 800 22px var(--font-ui);
    text-anchor: middle;
    fill: var(--coin-rim);
    opacity: 0.55;
  }
  .shine {
    fill: none;
    stroke: #fff;
    stroke-width: 3;
    stroke-linecap: round;
    opacity: 0.25;
  }
  .glasses {
    fill: rgb(255 255 255 / 18%);
    stroke: var(--coin-ink);
    stroke-width: 3;
  }
  .glasses path {
    fill: none;
  }
  .shades rect {
    fill: #1b1530;
  }
  .ray {
    stroke: #e0a800;
    stroke-width: 3;
    stroke-linecap: round;
  }
  .bulb {
    animation: glow 2.4s var(--ease-in-out) infinite alternate;
  }
  @keyframes glow {
    from {
      opacity: 0.85;
    }
    to {
      opacity: 1;
    }
  }
</style>

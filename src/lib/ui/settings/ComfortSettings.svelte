<script lang="ts">
  // Réglages de confort : sons et taille du texte.
  import Button from '../common/Button.svelte';
  import { setSoundsEnabled, soundsEnabled } from '../sound/sound';
  import { currentTextSize, setTextSize, TEXT_SIZES, type TextSize } from '../text-size';

  let sounds = $state(soundsEnabled());
  let text = $state<TextSize>(currentTextSize());

  function toggleSounds() {
    sounds = !sounds;
    setSoundsEnabled(sounds);
  }

  function pick(size: TextSize) {
    text = size;
    setTextSize(size);
  }
</script>

<section>
  <h2>Taille du texte</h2>
  <div class="segmented" role="radiogroup" aria-label="Taille du texte">
    {#each TEXT_SIZES as size (size.id)}
      <button role="radio" aria-checked={text === size.id} onclick={() => pick(size.id)}>
        <span style:font-size="{size.scale}em">{size.label}</span>
      </button>
    {/each}
  </div>
</section>

<section>
  <h2>Sons</h2>
  <Button variant="soft" onclick={toggleSounds}>{sounds ? 'Couper' : 'Activer'} les sons</Button>
  <p class="soft">Petits sons doux pendant le quiz (suivent le volume du téléphone).</p>
</section>

<style>
  section {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
  }
  h2,
  p {
    margin: 0;
  }
  h2 {
    font-size: var(--fs-md);
  }
  .soft {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .segmented {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
  }
  .segmented button {
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--c-text);
    font-weight: var(--fw-bold);
    font-size: 0.85rem;
    transition: background var(--dur-base);
  }
  .segmented button[aria-checked='true'] {
    background: var(--c-accent);
    color: var(--c-accent-text);
  }
</style>

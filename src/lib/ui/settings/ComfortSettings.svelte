<script lang="ts">
  // Réglages de confort : ambiance, taille du texte et sons.
  import { unlockedIds } from '../../core/achievements';
  import { isSkinUnlocked, SKINS, type SkinId } from '../../core/skins';
  import { currentStats, extraOf } from '../learn/achievements';
  import { currentSkin, setSkin } from '../skin';
  import Button from '../common/Button.svelte';
  import { setSoundsEnabled, soundsEnabled } from '../sound/sound';
  import { currentTextSize, setTextSize, TEXT_SIZES, type TextSize } from '../text-size';

  let sounds = $state(soundsEnabled());
  let skin = $state<SkinId>(currentSkin());
  const won = unlockedIds(currentStats(), extraOf()).length;

  function pickSkin(id: SkinId) {
    skin = id;
    setSkin(id);
  }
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
  <h2>Ambiance</h2>
  <div class="skins" role="radiogroup" aria-label="Ambiance de couleur">
    {#each SKINS as s (s.id)}
      {@const open = isSkinUnlocked(s, won)}
      <button
        role="radio"
        aria-checked={skin === s.id}
        disabled={!open}
        onclick={() => pickSkin(s.id)}
        style:--sw-bg={s.swatch[0]}
        style:--sw-ac={s.swatch[1]}
      >
        <span class="sw" aria-hidden="true">{open ? '' : '🔒'}</span>
        <strong>{s.name}</strong>
        <small>{open ? (skin === s.id ? 'Choisie' : 'Débloquée') : `${s.need} succès`}</small>
      </button>
    {/each}
  </div>
  <p class="soft">Gagne des succès pour débloquer de nouvelles couleurs.</p>
</section>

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
  .skins {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--sp-2);
  }
  .skins button {
    display: grid;
    justify-items: center;
    gap: 2px;
    min-height: 44px;
    padding: var(--sp-2) var(--sp-1);
    border: 0;
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 5%, transparent);
    color: var(--c-text);
    font: inherit;
    text-align: center;
    transition: box-shadow var(--dur-fast);
  }
  .skins button[aria-checked='true'] {
    box-shadow: 0 0 0 2px var(--c-accent);
  }
  .skins button:disabled {
    opacity: 0.6;
  }
  .sw {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--sw-bg) 50%, var(--sw-ac) 50%);
    box-shadow: 0 0 0 1px var(--c-hairline);
  }
  .skins strong {
    font-size: var(--fs-sm);
  }
  .skins small {
    font-size: var(--fs-xs);
    color: var(--c-text-soft);
  }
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

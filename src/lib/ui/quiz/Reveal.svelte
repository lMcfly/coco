<script lang="ts">
  // Fiche qui monte après une réponse : verdict, photo (Wikipédia), explication, « Le savais-tu ? ».
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import type { ThemeId } from '../../core/themes';
  import { IMG_SIZES, isTall, srcsetFor, type Illustration } from '../../core/illustration';
  import { fetchIllustration } from '../../data/illustration';
  import type { Question } from '../../schema/question';
  import Coco from '../coco/Coco.svelte';
  import Button from '../common/Button.svelte';
  import { DUR, ms } from '../motion';

  let {
    question,
    correct,
    phrase,
    theme,
    isLast,
    onnext,
  }: {
    question: Question;
    correct: boolean;
    phrase: string;
    theme: ThemeId | null;
    isLast: boolean;
    onnext: () => void;
  } = $props();

  let ill = $state<Illustration | null>(null);
  let status = $state<'loading' | 'ready' | 'none'>('loading');
  let imgLoaded = $state(false);
  let tall = $state(false);

  onMount(async () => {
    ill = await fetchIllustration(question.wiki, question.choices[question.answer], question.photo);
    status = ill?.image ? 'ready' : 'none';
    if (ill?.image) tall = isTall(ill.image.width, ill.image.height);
  });

  function loaded(e: Event) {
    const img = e.currentTarget as HTMLImageElement;
    tall = isTall(img.naturalWidth, img.naturalHeight);
    imgLoaded = true;
  }
</script>

<div class="backdrop" transition:fade={{ duration: ms(DUR.base) }} aria-hidden="true"></div>
<div
  class="sheet"
  class:ok={correct}
  role="dialog"
  aria-label={correct ? 'Bonne réponse' : 'Mauvaise réponse'}
  in:fly={{ y: 400, duration: ms(DUR.slow) }}
>
  <div class="scroll content">
    <header>
      <span class="badge" aria-hidden="true">{correct ? '✓' : '✕'}</span>
      <div>
        <h2>{correct ? 'Bien vu !' : 'Pas cette fois'}</h2>
        <p class="answer">Réponse : <strong>{question.choices[question.answer]}</strong></p>
      </div>
    </header>

    <figure class:loaded={imgLoaded} class:tall>
      {#if status === 'ready' && ill?.image}
        {@const srcset = srcsetFor(ill.image.src, ill.image.maxWidth)}
        {#if tall}
          <img
            class="blur"
            src={ill.image.src}
            {srcset}
            sizes={IMG_SIZES}
            alt=""
            aria-hidden="true"
          />
        {/if}
        <img
          class="photo"
          src={ill.image.src}
          {srcset}
          sizes={IMG_SIZES}
          width={ill.image.width || undefined}
          height={ill.image.height || undefined}
          alt={ill.title}
          decoding="async"
          onload={loaded}
          onerror={() => (status = 'none')}
        />
        <figcaption>
          <a href={ill.image.fileUrl} target="_blank" rel="noopener noreferrer">
            Photo : Wikimedia · auteur et licence
          </a>
        </figcaption>
      {:else if status === 'none'}
        <div class="fallback">
          <Coco emotion={correct ? 'very-happy' : 'thinking'} {theme} size={120} />
        </div>
      {/if}
    </figure>

    <p class="explanation">{question.explanation}</p>

    {#if ill?.extract}
      <aside class="fact">
        <h3>Le savais-tu ?</h3>
        <p>{ill.extract}</p>
        {#if ill.pageUrl}
          <a href={ill.pageUrl} target="_blank" rel="noopener noreferrer">Lire sur Wikipédia</a>
        {/if}
      </aside>
    {/if}

    <div class="coco">
      <Coco emotion={correct ? 'happy' : 'sad'} {theme} size={52} />
      <p>{phrase}</p>
    </div>
  </div>
  <footer>
    <Button size="lg" onclick={onnext}>{isLast ? 'Voir mon score' : 'Suivant'}</Button>
  </footer>
</div>

<style>
  .backdrop {
    position: absolute;
    z-index: 10;
    inset: 0;
    background: var(--c-overlay);
  }
  .sheet {
    --tone: var(--c-error);
    position: absolute;
    z-index: 11;
    inset: auto 0 0;
    max-height: 86%;
    display: grid;
    grid-template-rows: 1fr auto;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    background: var(--c-bg);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      var(--shadow-lg);
    overflow: hidden;
  }
  .sheet.ok {
    --tone: var(--c-success);
  }
  .sheet::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 5px;
    background: var(--tone);
  }
  .content {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    padding: var(--sp-5) var(--sp-4) var(--sp-3);
  }
  .content > :global(*) {
    flex: none;
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
  }
  .badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--tone);
    color: #fff;
    font-size: 1.4rem;
    font-weight: var(--fw-bold);
    box-shadow: 0 6px 16px color-mix(in srgb, var(--tone) 40%, transparent);
  }
  h2,
  h3,
  p {
    margin: 0;
  }
  h2 {
    font-size: var(--fs-lg);
    line-height: var(--lh-tight);
  }
  .answer {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .answer strong {
    color: var(--c-text);
  }
  figure {
    position: relative;
    margin: 0;
    aspect-ratio: 16 / 10;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: linear-gradient(
      110deg,
      var(--c-decor-soft) 30%,
      color-mix(in srgb, var(--c-decor-soft) 60%, #fff) 50%,
      var(--c-decor-soft) 70%
    );
    background-size: 250% 100%;
    animation: shimmer 1.2s linear infinite;
    box-shadow: 0 0 0 1px var(--c-hairline);
  }
  figure.loaded,
  figure:has(.fallback) {
    animation: none;
  }
  img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity var(--dur-slow) var(--ease-out);
  }
  .loaded img {
    opacity: 1;
  }
  /* Photo en hauteur : entière, posée sur un fond flou d'elle-même (pas de visage coupé). */
  .tall .photo {
    object-fit: contain;
  }
  .blur {
    object-fit: cover;
    filter: blur(22px) saturate(1.3);
    transform: scale(1.15);
  }
  .loaded .blur {
    opacity: 0.75;
  }
  figcaption {
    position: absolute;
    right: var(--sp-2);
    bottom: var(--sp-2);
  }
  figcaption a {
    display: inline-block;
    padding: 2px var(--sp-2);
    border-radius: var(--radius-pill);
    background: rgb(0 0 0 / 55%);
    color: #fff;
    font-size: 0.6875rem;
    text-decoration: none;
  }
  .fallback {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background:
      radial-gradient(
        circle at 50% 60%,
        color-mix(in srgb, var(--c-decor) 35%, transparent),
        transparent 65%
      ),
      color-mix(in srgb, var(--c-accent) 12%, var(--c-surface));
  }
  .explanation {
    font-size: var(--fs-md);
  }
  .fact {
    display: grid;
    gap: var(--sp-1);
    padding: var(--sp-3) var(--sp-4);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    box-shadow:
      inset 3px 0 0 var(--c-decor),
      0 0 0 1px var(--c-hairline);
  }
  .fact h3 {
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--c-text-soft);
  }
  .fact p {
    font-size: var(--fs-sm);
  }
  .fact a {
    justify-self: start;
    color: var(--c-text);
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  .coco {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
    font-style: italic;
  }
  footer {
    display: grid;
    padding: var(--sp-3) var(--sp-4) calc(max(var(--safe-b), 24px) + var(--sp-2));
    border-top: 1px solid var(--c-hairline);
  }
  @keyframes shimmer {
    to {
      background-position: -150% 0;
    }
  }
</style>

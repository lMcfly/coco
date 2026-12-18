<script lang="ts">
  // Fiche compacte d'une question ratée (Révision) : photo (chargée à l'arrivée à l'écran), question, réponse ;
  // l'explication s'ouvre au toucher (moins de défilement).
  import { slide } from 'svelte/transition';
  import { DUR, ms } from '../motion';
  import { onMount } from 'svelte';
  import type { LearnItem } from '../../core/learn';
  import { thumbAt } from '../../core/illustration';
  import { fetchIllustration } from '../../data/illustration';
  import type { Question } from '../../schema/question';

  let { item }: { item: LearnItem<Question> } = $props();

  let el: HTMLElement;
  let src = $state<string | null>(null);
  let open = $state(false);

  onMount(() => {
    const q = item.question;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        void fetchIllustration(q.wiki, q.choices[q.answer], q.photo).then((ill) => {
          if (ill?.image) src = thumbAt(ill.image.src, 320) ?? ill.image.src;
        });
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  });
</script>

<article bind:this={el} class:missed={item.ok === false} class:open>
  <button class="head" aria-expanded={open} onclick={() => (open = !open)}>
    <span class="photo">
      {#if src}<img {src} alt="" loading="lazy" decoding="async" />{/if}
    </span>
    <span class="text">
      <span class="q">{item.question.question}</span>
      <span class="a">
        ✓ {item.question.choices[item.question.answer]}
        {#if item.ok === false}<span class="tag">à revoir</span>{/if}
      </span>
    </span>
    <span class="chev" aria-hidden="true">›</span>
  </button>
  {#if open}
    <p class="e" transition:slide={{ duration: ms(DUR.base) }}>{item.question.explanation}</p>
  {/if}
</article>

<style>
  article {
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
    border-left: 4px solid var(--c-success);
  }
  article.missed {
    border-left-color: var(--c-error);
  }
  .head {
    width: 100%;
    display: grid;
    grid-template-columns: 52px 1fr auto;
    align-items: center;
    gap: var(--sp-3);
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  .text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .chev {
    color: var(--c-text-soft);
    font-size: 1.4rem;
    transition: rotate var(--dur-base) var(--ease-out);
  }
  .open .chev {
    rotate: 90deg;
  }
  .photo {
    width: 52px;
    height: 52px;
    border-radius: var(--radius-sm, 10px);
    overflow: hidden;
    background: color-mix(in srgb, var(--c-text) 6%, transparent);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    animation: fade-in var(--dur-base) var(--ease-out) both;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  p {
    margin: 0;
  }
  .q {
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  .a {
    font-weight: var(--fw-bold);
    color: var(--c-accent);
  }
  .tag {
    margin-left: var(--sp-1);
    padding: 1px 8px;
    border-radius: var(--radius-pill);
    background: var(--c-error-bg);
    color: var(--c-error);
    font-size: 0.75rem;
    vertical-align: middle;
  }
  .e {
    margin: var(--sp-2) 0 var(--sp-1);
    font-size: var(--fs-sm);
    color: var(--c-text-soft);
  }
</style>

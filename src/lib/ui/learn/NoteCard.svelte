<script lang="ts">
  // Fiche du carnet : photo (chargée quand la fiche arrive à l'écran), question, réponse, savoir.
  import { onMount } from 'svelte';
  import type { LearnItem } from '../../core/learn';
  import { thumbAt } from '../../core/illustration';
  import { fetchIllustration } from '../../data/illustration';
  import type { Question } from '../../schema/question';

  let { item }: { item: LearnItem<Question> } = $props();

  let el: HTMLElement;
  let src = $state<string | null>(null);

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

<article bind:this={el} class:missed={item.ok === false}>
  <div class="photo">
    {#if src}<img {src} alt="" loading="lazy" decoding="async" />{/if}
  </div>
  <div class="text">
    <p class="q">{item.question.question}</p>
    <p class="a">
      ✓ {item.question.choices[item.question.answer]}
      {#if item.ok === false}<span class="tag">à revoir</span>{/if}
    </p>
    <p class="e">{item.question.explanation}</p>
  </div>
</article>

<style>
  article {
    display: grid;
    grid-template-columns: 84px 1fr;
    gap: var(--sp-3);
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
    border-left: 4px solid var(--c-success);
  }
  article.missed {
    border-left-color: var(--c-error);
  }
  .photo {
    width: 84px;
    height: 84px;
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
    margin-top: var(--sp-1);
    font-weight: var(--fw-bold);
    color: var(--c-accent);
  }
  .tag {
    margin-left: var(--sp-1);
    padding: 1px 8px;
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-error) 18%, transparent);
    color: var(--c-error);
    font-size: 0.75rem;
    vertical-align: middle;
  }
  .e {
    margin-top: var(--sp-1);
    font-size: var(--fs-sm);
    color: var(--c-text-soft);
  }
</style>

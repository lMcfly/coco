<script lang="ts">
  // Guide iPhone « nouvelle icône » : UN seul copier (adresse + sauvegarde), puis les deux
  // gestes qu'Apple réserve à l'utilisateur. La progression revient toute seule.
  import { app } from '../../app/app.svelte';
  import { APP_URL } from '../../core/share';
  import { moveLink } from '../../storage/backup';
  import { markIconCurrent } from '../app-icon';
  import Button from '../common/Button.svelte';
  import Sheet from '../common/Sheet.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const link = moveLink(app.progress, APP_URL);
  let copied = $state<'no' | 'yes' | 'manual'>('no');
  const iconUrl = `${import.meta.env.BASE_URL}icons/pwa-192x192.png`;

  async function prepare() {
    try {
      await navigator.clipboard.writeText(link);
      copied = 'yes';
    } catch {
      copied = 'manual';
    }
  }

  function close() {
    markIconCurrent();
    onclose();
  }
</script>

<Sheet onclose={close} label="Nouvelle icône">
  <div class="guide">
    <div class="hero" aria-hidden="true">
      <span class="glow"></span>
      <img src={iconUrl} alt="" width="96" height="96" />
    </div>
    <h2>Coco a une nouvelle tête ✨</h2>
    <p class="soft">
      L’iPhone ne change pas l’icône tout seul. 3 gestes, et ta progression te suit.
    </p>

    <ol>
      <li class:done={copied !== 'no'}>
        {#if copied === 'yes'}
          <p><strong>C’est prêt !</strong> <span class="ok">Lien copié.</span></p>
        {:else if copied === 'manual'}
          <p><strong>Copie ce lien</strong> (appui long → Copier) :</p>
          <textarea readonly rows="3" onfocus={(e) => e.currentTarget.select()}>{link}</textarea>
        {:else}
          <Button size="md" onclick={prepare}>Préparer</Button>
        {/if}
      </li>
      <li>
        <p><strong>Supprime Coco</strong> de l’écran d’accueil (appui long → Supprimer l’app).</p>
      </li>
      <li>
        <p>
          <strong>Ouvre Safari</strong>, touche la barre d’adresse → « Coller et aller », puis
          Partager → « Sur l’écran d’accueil ».
        </p>
      </li>
    </ol>
    <p class="soft small">
      Ta progression revient toute seule. Sinon, dans la nouvelle Coco : « Récupérer ma progression
      ».
    </p>

    <Button variant="ghost" onclick={close}>{copied === 'no' ? 'Plus tard' : 'Fermer'}</Button>
  </div>
</Sheet>

<style>
  .guide {
    display: grid;
    gap: var(--sp-3);
    justify-items: center;
    text-align: center;
  }
  .hero {
    position: relative;
    display: grid;
    place-items: center;
    width: 140px;
    height: 120px;
  }
  .glow {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(circle, rgb(255 205 90 / 0.55), transparent 65%);
    animation: glow 2.4s ease-in-out infinite;
  }
  .hero img {
    position: relative;
    border-radius: 22px;
    box-shadow: 0 12px 28px rgb(0 0 0 / 0.3);
    animation:
      arrive 500ms var(--ease-bounce, ease-out) both,
      float 3s 500ms ease-in-out infinite;
  }
  @keyframes arrive {
    from {
      transform: scale(0.4) rotate(-12deg);
      opacity: 0;
    }
  }
  @keyframes float {
    50% {
      transform: translateY(-6px);
    }
  }
  @keyframes glow {
    50% {
      transform: scale(1.12);
      opacity: 0.7;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .glow,
    .hero img {
      animation: none;
    }
  }
  h2 {
    margin: 0;
    font-size: var(--fs-lg);
  }
  p {
    margin: 0;
  }
  .soft {
    color: var(--c-text-soft);
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
    display: grid;
    gap: var(--sp-2);
    width: 100%;
    text-align: left;
  }
  li {
    counter-increment: step;
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-3) var(--sp-3) 3rem;
    position: relative;
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 4%, transparent);
  }
  li::before {
    content: counter(step);
    position: absolute;
    left: var(--sp-3);
    top: var(--sp-3);
    width: 1.6em;
    height: 1.6em;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--c-accent);
    color: var(--c-accent-text);
    font-weight: 800;
  }
  li.done::before {
    content: '✓';
    background: var(--c-success);
  }
  .small {
    font-size: var(--fs-sm);
  }
  .ok {
    color: var(--c-success);
    font-weight: 700;
  }
  textarea {
    width: 100%;
    font: inherit;
    font-size: var(--fs-sm);
  }
</style>

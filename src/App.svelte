<script lang="ts">
  import { APP_NAME } from './lib/core/app';
</script>

<main>
  <img
    class="coin"
    src="{import.meta.env.BASE_URL}icons/coco.svg"
    alt=""
    width="128"
    height="128"
  />
  <h1>{APP_NAME}</h1>
  <p>Le quiz du jour arrive bientôt.</p>
  <button type="button" disabled>Le quiz du jour</button>
</main>

<style>
  main {
    min-height: 100dvh;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-3);
    text-align: center;
    padding: var(--sp-5);
  }

  h1 {
    margin: 0;
    font-size: var(--fs-2xl);
  }

  p {
    margin: 0;
    color: var(--c-text-soft);
  }

  .coin {
    animation: float 3s var(--ease-in-out) infinite alternate;
  }

  button {
    margin-top: var(--sp-4);
    padding: var(--sp-3) var(--sp-6);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--c-accent);
    color: var(--c-accent-text);
    font-weight: var(--fw-bold);
    font-size: var(--fs-lg);
    box-shadow: var(--shadow-press);
    transition: transform var(--dur-fast) var(--ease-out);
  }

  button:disabled {
    opacity: 0.6;
  }

  button:not(:disabled):active {
    transform: translateY(2px);
  }

  @keyframes float {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-8px);
    }
  }
</style>

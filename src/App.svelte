<script lang="ts">
  import { APP_NAME } from './lib/core/app';
</script>

<main>
  <h1>{APP_NAME}</h1>
  <p>Le quiz du jour arrive bientôt.</p>
</main>

<style>
  main {
    min-height: 100dvh;
    display: grid;
    place-content: center;
    text-align: center;
    padding: 1.5rem;
  }
</style>

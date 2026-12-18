<script lang="ts">
  // Titre de page. Le retour est en bas (ActionBar), à portée de pouce, et par glissement.
  let { title }: { title: string } = $props();
</script>

<header>
  <h1>{title}</h1>
</header>

<style>
  header {
    display: flex;
    justify-content: center;
    padding: var(--sp-3) var(--sp-4) var(--sp-2);
  }
  h1 {
    margin: 0;
    font-size: var(--fs-lg);
    text-align: center;
  }
</style>

<script lang="ts">
  // Modèle de l'icône de l'app (dev seulement) : capturé en PNG aux différentes tailles.
  // #/dev/icon = icône pleine ; #/dev/icon/mask = version « maskable » (Coco plus petit).
  import Coco from '../../lib/ui/coco/Coco.svelte';

  const mask = location.hash.endsWith('/mask');
</script>

<div class="icon" class:mask>
  <div class="halo"></div>
  <div class="coco"><Coco emotion="happy" size={mask ? 300 : 380} label="Coco" /></div>
</div>

<style>
  :global(body) {
    margin: 0;
    background: transparent;
  }
  :global(body::before) {
    display: none;
  }
  .icon {
    position: fixed;
    inset: 0 auto auto 0;
    width: 512px;
    height: 512px;
    overflow: hidden;
    display: grid;
    place-items: center;
    background:
      radial-gradient(circle at 50% 30%, #5b47b8 0%, transparent 60%),
      linear-gradient(180deg, #3b2f86 0%, #1d1747 100%);
  }
  .halo {
    position: absolute;
    width: 78%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle, rgb(255 205 90 / 0.55) 0%, rgb(255 205 90 / 0) 68%);
  }
  .coco {
    position: relative;
    transform: translateY(4%);
    filter: drop-shadow(0 18px 18px rgb(0 0 0 / 0.35));
  }
  .mask .coco {
    transform: translateY(3%);
  }
</style>

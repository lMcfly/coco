<script lang="ts">
  // Pouce de Coco par-dessus l'objet tenu (main droite, repère centré sur la main) :
  // l'objet passe ENTRE la paume et le pouce, il est donc vraiment tenu.
  let { x = -2, y = -3 }: { x?: number; y?: number } = $props();
  const id = $props.id();
</script>

<defs>
  <radialGradient id="{id}-ball" cx="35%" cy="30%" r="70%">
    <stop offset="0" stop-color="#f6c04a" />
    <stop offset="1" stop-color="#9a5a08" />
  </radialGradient>
</defs>
<circle cx={x + 0.6} cy={y + 1.2} r="5.2" fill="#5a3205" opacity="0.35" />
<circle cx={x} cy={y} r="5" fill="url(#{id}-ball)" />
<circle cx={x - 1.6} cy={y - 1.8} r="1.4" fill="#fff6c4" opacity="0.8" />

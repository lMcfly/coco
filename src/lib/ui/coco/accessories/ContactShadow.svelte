<script lang="ts">
  // Ombre portée d'un accessoire SUR la pièce (découpée au disque de Coco) :
  // c'est elle qui « pose » l'objet sur Coco au lieu de le faire flotter.
  let {
    cx = 100,
    cy,
    rx,
    ry,
    opacity = 0.32,
  }: { cx?: number; cy: number; rx: number; ry: number; opacity?: number } = $props();
  const id = $props.id();
</script>

<defs>
  <clipPath id="{id}-coin"><circle cx="100" cy="110" r="66" /></clipPath>
  <filter id="{id}-blur" x="-30%" y="-80%" width="160%" height="260%">
    <feGaussianBlur stdDeviation="3.5" />
  </filter>
</defs>
<g clip-path="url(#{id}-coin)">
  <ellipse {cx} {cy} {rx} {ry} fill="#5a3205" {opacity} filter="url(#{id}-blur)" />
</g>

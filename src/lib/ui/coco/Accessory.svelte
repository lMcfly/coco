<script lang="ts">
  import type { ThemeId } from '../../core/themes';
  import Anglais from './accessories/Anglais.svelte';
  import Culture from './accessories/Culture.svelte';
  import Finance from './accessories/Finance.svelte';
  import Francais from './accessories/Francais.svelte';
  import HistoireGeo from './accessories/HistoireGeo.svelte';
  import Pop from './accessories/Pop.svelte';
  import type { Part } from './accessories/types';

  // Accessoires dans le même style 2,5D que Coco : dégradés, reflets, épaisseur.
  let { theme, part }: { theme: ThemeId; part: Part } = $props();

  const BY_THEME = {
    anglais: Anglais,
    finance: Finance,
    culture: Culture,
    'histoire-geo': HistoireGeo,
    francais: Francais,
    pop: Pop,
  } as const;
  const Drawing = $derived(BY_THEME[theme]);
</script>

<Drawing {part} />

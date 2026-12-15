import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config';

// Génère les icônes PNG (favicon, 64/192/512, maskable, apple-touch) depuis le SVG maison.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: '#fff4d6' } },
    apple: { ...preset.apple, resizeOptions: { background: '#fff4d6' } },
  },
  images: ['public/icons/coco.svg'],
});

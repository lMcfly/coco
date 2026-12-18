import { mount } from 'svelte';
import App from './App.svelte';
import './styles/global.css';
import { setupPwa } from './pwa';
import { initTextSize } from './lib/ui/text-size';
import { lockViewport } from './lib/ui/viewport';
import { syncPush } from './lib/ui/notifications';
import { app } from './lib/app/app.svelte';
import { install } from './lib/ui/install.svelte';
import { watchNetwork } from './lib/ui/network';
import { initSwipeBack } from './lib/ui/swipe-back';

const target = document.getElementById('app');
if (!target) throw new Error('Élément #app introuvable');

lockViewport();
initTextSize();
setupPwa();
install.init();
watchNetwork();
initSwipeBack();

const root = mount(App, { target });
syncPush(app.progress.settings.notifications);
hideSplash();

/** Retire l'écran de démarrage (index.html) une fois l'app affichée, en fondu. */
function hideSplash(): void {
  const splash = document.getElementById('splash');
  if (!splash) return;
  requestAnimationFrame(() => {
    splash.classList.add('out');
    setTimeout(() => splash.remove(), 420);
  });
}

export default root;

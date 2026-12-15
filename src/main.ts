import { mount } from 'svelte';
import App from './App.svelte';
import './styles/global.css';
import { setupPwa } from './pwa';
import { lockViewport } from './lib/ui/viewport';
import { syncPush } from './lib/ui/notifications';
import { app } from './lib/app/app.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('Élément #app introuvable');

lockViewport();
setupPwa();

const root = mount(App, { target });
syncPush(app.progress.settings.notifications);

export default root;

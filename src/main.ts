import { mount } from 'svelte';
import App from './App.svelte';
import './styles/global.css';
import { setupPwa } from './pwa';
import { lockViewport } from './lib/ui/viewport';

const target = document.getElementById('app');
if (!target) throw new Error('Élément #app introuvable');

lockViewport();
setupPwa();

export default mount(App, { target });

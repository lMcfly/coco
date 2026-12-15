import { mount } from 'svelte';
import App from './App.svelte';
import './styles/global.css';
import { setupPwa } from './pwa';

const target = document.getElementById('app');
if (!target) throw new Error('Élément #app introuvable');

setupPwa();

export default mount(App, { target });

import { render } from 'preact';
import { App } from './ui/App.tsx';
import { saveSettings } from './ui/store.ts';
import './ui/styles.css';
saveSettings();
render(<App />, document.getElementById('root')!);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

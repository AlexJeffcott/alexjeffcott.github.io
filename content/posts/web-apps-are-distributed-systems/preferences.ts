import { loadPreferences, savePreferences } from './api';
import { preferences } from './store';

const channel = new BroadcastChannel('preferences');

channel.addEventListener('message', async () => {
  preferences.value = await loadPreferences();
});

export const updatePreferences = async (next: typeof preferences.value) => {
  await savePreferences(next);
  preferences.value = next;
  channel.postMessage('changed');
};

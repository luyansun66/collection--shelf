import { ref } from 'vue';
import { settingsDB } from '../db';

const theme = ref('system');
const mq = window.matchMedia('(prefers-color-scheme: dark)');
let systemListener = null;

function apply() {
  const resolved = theme.value === 'system'
    ? (mq.matches ? 'dark' : 'light')
    : theme.value;
  document.documentElement.dataset.theme = resolved;
}

function bindSystemFollow() {
  if (systemListener) {
    mq.removeEventListener('change', systemListener);
    systemListener = null;
  }
  if (theme.value === 'system') {
    systemListener = apply;
    mq.addEventListener('change', systemListener);
  }
}

export async function initTheme() {
  const s = await settingsDB.get();
  theme.value = s.theme || 'system';
  apply();
  bindSystemFollow();
}

export function useTheme() {
  return {
    theme,
    async setTheme(value) {
      theme.value = value;
      await settingsDB.update({ theme: value });
      apply();
      bindSystemFollow();
    }
  };
}

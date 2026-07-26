import { ref } from 'vue';

// 挂载在 window 对象上，跨组件生命周期持久化
if (window.__typewriterPlayed === undefined) {
  window.__typewriterPlayed = false;
}

export function useTypewriterState() {
  const played = ref(window.__typewriterPlayed);
  const markPlayed = () => {
    window.__typewriterPlayed = true;
    played.value = true;
  };
  return { played, markPlayed };
}

// 轻量全局 Toast 通知
const TOAST_EVENT = 'kb:toast';

export function useToast() {
  const show = (message, type = 'info') => {
    window.dispatchEvent(new CustomEvent(TOAST_EVENT, {
      detail: {
        message: String(message || ''),
        type,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      }
    }));
  };
  return {
    show,
    success: (message) => show(message, 'success'),
    error: (message) => show(message, 'error'),
    info: (message) => show(message, 'info')
  };
}

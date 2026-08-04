<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="`toast-${t.type}`">
        <span class="toast-icon">
          <svg v-if="t.type === 'success'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <svg v-else-if="t.type === 'error'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </span>
        <span>{{ t.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const TOAST_EVENT = 'kb:toast';
const DURATION = 3200;

const toasts = ref([]);
const timers = new Map();

const dismiss = (id) => {
  const timer = timers.get(id);
  if (timer) { clearTimeout(timer); timers.delete(id); }
  toasts.value = toasts.value.filter(t => t.id !== id);
};

const onToast = (event) => {
  const detail = event.detail || {};
  if (!detail.message) return;
  const toast = { id: detail.id, message: detail.message, type: detail.type || 'info' };
  toasts.value.push(toast);
  const timer = setTimeout(() => dismiss(toast.id), DURATION);
  timers.set(toast.id, timer);
};

onMounted(() => {
  window.addEventListener(TOAST_EVENT, onToast);
});

onUnmounted(() => {
  window.removeEventListener(TOAST_EVENT, onToast);
  timers.forEach(t => clearTimeout(t));
  timers.clear();
});
</script>

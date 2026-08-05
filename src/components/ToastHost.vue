<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="`toast-${t.type}`">
        <span class="toast-icon">
          <PhCheckCircle v-if="t.type === 'success'" :size="16" weight="bold" />
          <PhWarningCircle v-else-if="t.type === 'error'" :size="16" weight="bold" />
          <PhInfo v-else :size="16" weight="bold" />
        </span>
        <span>{{ t.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { PhCheckCircle, PhWarningCircle, PhInfo } from '@phosphor-icons/vue';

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

<script setup>
import { PhPlus } from '@phosphor-icons/vue';
import { useUI } from '../composables/useUI';

const ui = useUI();
</script>

<template>
  <button type="button" class="float-add" aria-label="添加帖子" @click="ui.openSave">
    <span class="hover-circle" aria-hidden="true"></span>
    <span class="label-stack">
      <span class="pill-label">
        <PhPlus :size="16" weight="bold" />
        添加帖子
      </span>
      <span class="pill-label-hover" aria-hidden="true">
        <PhPlus :size="16" weight="bold" />
        添加帖子
      </span>
    </span>
  </button>
</template>

<style scoped>
.float-add {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  z-index: calc(var(--z-nav) + 1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 46px;
  padding: 0 24px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--btn);
  color: var(--btn-contrast);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  box-shadow: var(--shadow-lift);
  transition: transform var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-base) var(--ease-out-expo);
}
.float-add:active { transform: translateX(-50%) scale(0.97); }

.hover-circle {
  position: absolute;
  left: 50%;
  bottom: -38%;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: var(--bg);
  transform: translateX(-50%) scale(0);
  transform-origin: 50% 100%;
  transition: transform 0.45s var(--ease-out-expo);
  pointer-events: none;
  z-index: 1;
}
.float-add:hover .hover-circle { transform: translateX(-50%) scale(1); }

.label-stack {
  position: relative;
  display: inline-flex;
  align-items: center;
  line-height: 1;
  z-index: 2;
}
.pill-label,
.pill-label-hover {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  line-height: 1;
  transition: transform 0.45s var(--ease-out-expo);
}
.pill-label-hover {
  position: absolute;
  left: 0;
  top: 0;
  color: var(--ink);
  transform: translateY(120%);
}
.float-add:hover .pill-label { transform: translateY(-120%); }
.float-add:hover .pill-label-hover { transform: translateY(0); }
</style>

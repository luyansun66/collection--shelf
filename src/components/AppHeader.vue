<script setup>
import { ref } from 'vue';
import { PhPlus, PhGearSix, PhList, PhX } from '@phosphor-icons/vue';
import { useUI } from '../composables/useUI';

const ui = useUI();
const menuOpen = ref(false);
</script>

<template>
  <header class="app-header">
    <div class="nav-island">
      <router-link to="/" class="brand" @click="menuOpen = false">
        <span class="brand-mark" aria-hidden="true">识</span>
        <span class="brand-name">知识流</span>
      </router-link>

      <nav class="nav-links" aria-label="主导航">
        <div class="pill-item">
          <router-link
            to="/"
            class="pill"
            :class="{ 'is-active': $route.path === '/' }"
            :aria-current="$route.path === '/' ? 'page' : undefined"
          >
            <span class="hover-circle" aria-hidden="true"></span>
            <span class="label-stack">
              <span class="pill-label">今日</span>
              <span class="pill-label-hover" aria-hidden="true">今日</span>
            </span>
          </router-link>
          <span v-if="$route.path === '/'" class="pill-active-dot" aria-hidden="true"></span>
        </div>
        <div class="pill-item">
          <router-link
            to="/library"
            class="pill"
            :class="{ 'is-active': $route.path === '/library' }"
            :aria-current="$route.path === '/library' ? 'page' : undefined"
          >
            <span class="hover-circle" aria-hidden="true"></span>
            <span class="label-stack">
              <span class="pill-label">全部</span>
              <span class="pill-label-hover" aria-hidden="true">全部</span>
            </span>
          </router-link>
          <span v-if="$route.path === '/library'" class="pill-active-dot" aria-hidden="true"></span>
        </div>
      </nav>

      <div class="nav-actions">
        <button class="nav-add" @click="ui.openSave">
          <PhPlus :size="15" weight="bold" />
          添加帖子
        </button>
        <button class="icon-btn" aria-label="设置" title="设置" @click="ui.openSettings">
          <PhGearSix :size="17" weight="bold" />
        </button>
        <button class="icon-btn hamburger" aria-label="菜单" @click="menuOpen = !menuOpen">
          <PhList v-if="!menuOpen" :size="20" weight="bold" />
          <PhX v-else :size="20" weight="bold" />
        </button>
      </div>
    </div>

    <!-- 移动端全屏菜单 -->
    <Transition name="menu">
      <div v-if="menuOpen" class="menu-overlay" @click.self="menuOpen = false">
        <nav class="menu-links" aria-label="移动端导航">
          <router-link to="/" class="menu-link" @click="menuOpen = false">今日</router-link>
          <router-link to="/library" class="menu-link" @click="menuOpen = false">全部内容</router-link>
          <button class="btn btn-primary btn-lg menu-add" @click="menuOpen = false; ui.openSave()">
            <PhPlus :size="18" weight="bold" />
            添加帖子
          </button>
        </nav>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-nav);
  padding: 14px 16px 0;
  pointer-events: none;
}
.nav-island {
  pointer-events: auto;
  max-width: 1080px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 54px;
  padding: 5px 6px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
  animation: nav-in 0.6s var(--ease-out-expo) both;
}
@keyframes nav-in {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: none; }
}

.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.brand-mark {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--ink);
  color: var(--bg);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 700;
  transition: transform 0.5s var(--ease-out-expo);
}
.brand:hover .brand-mark { transform: rotate(360deg); }
.brand-name { font-family: var(--font-heading); font-size: 17px; font-weight: 700; letter-spacing: -0.02em; }

.nav-links { display: none; align-items: center; height: 100%; gap: 4px; }
.pill-item {
  position: relative;
  display: flex;
  align-items: center;
  height: 100%;
}
.pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 18px;
  border-radius: var(--radius-pill);
  background: var(--ink);
  color: var(--bg);
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-out-expo);
}
.pill:active { transform: scale(0.97); }
.hover-circle {
  position: absolute;
  left: 50%;
  bottom: -38%;
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: var(--accent);
  transform: translateX(-50%) scale(0);
  transform-origin: 50% 100%;
  transition: transform 0.45s var(--ease-out-expo);
  pointer-events: none;
  z-index: 1;
}
.pill:hover .hover-circle { transform: translateX(-50%) scale(1); }
.label-stack { position: relative; display: inline-block; line-height: 1; z-index: 2; }
.pill-label,
.pill-label-hover { display: inline-block; line-height: 1; transition: transform 0.45s var(--ease-out-expo); }
.pill-label-hover {
  position: absolute;
  left: 0;
  top: 0;
  color: var(--bg);
  transform: translateY(120%);
}
.pill:hover .pill-label { transform: translateY(-120%); }
.pill:hover .pill-label-hover { transform: translateY(0); }
.pill-active-dot {
  position: absolute;
  bottom: 1px;
  left: 50%;
  transform: translateX(-50%);
  width: 10px;
  height: 3px;
  border-radius: 999px;
  background: var(--accent);
}

.nav-actions { display: flex; align-items: center; gap: 8px; }
.nav-add {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--bg);
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-base) var(--ease-out-expo);
}
.nav-add:hover { box-shadow: 0 6px 18px color-mix(in srgb, var(--accent) 35%, transparent); }
.nav-add:active { transform: scale(0.97); }
.icon-btn {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--ink);
  color: var(--bg);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo), transform var(--duration-fast) var(--ease-out-expo);
}
.icon-btn:hover { background: var(--accent); color: var(--bg); }
.icon-btn:active { transform: scale(0.94); }
.hamburger { display: inline-flex; }

@media (min-width: 768px) {
  .nav-links { display: flex; }
  .hamburger { display: none; }
}

/* 移动端全屏菜单 */
.menu-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-mask);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.menu-links { display: flex; flex-direction: column; align-items: center; gap: 22px; }
.menu-link {
  font-family: var(--font-heading);
  font-size: 30px;
  font-weight: 700;
  color: var(--ink);
  text-decoration: none;
  opacity: 0;
  transform: translateY(16px);
  animation: menu-item-in 0.45s var(--ease-out-expo) forwards;
}
.menu-link:nth-child(1) { animation-delay: 80ms; }
.menu-link:nth-child(2) { animation-delay: 140ms; }
.menu-add { margin-top: 14px; opacity: 0; animation: menu-item-in 0.45s var(--ease-out-expo) 200ms forwards; }
@keyframes menu-item-in {
  to { opacity: 1; transform: translateY(0); }
}
.menu-enter-active, .menu-leave-active { transition: opacity var(--duration-base) var(--ease-out-expo); }
.menu-enter-from, .menu-leave-to { opacity: 0; }
</style>

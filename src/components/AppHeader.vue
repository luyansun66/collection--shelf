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
        <router-link to="/" class="nav-link" :class="{ active: $route.path === '/' }">
          今日
        </router-link>
        <router-link to="/library" class="nav-link" :class="{ active: $route.path === '/library' }">
          全部
        </router-link>
      </nav>

      <div class="nav-actions">
        <button class="btn btn-primary btn-sm nav-add" @click="ui.openSave">
          <PhPlus :size="16" weight="bold" />
          添加帖子
        </button>
        <button class="icon-btn" aria-label="设置" title="设置" @click="ui.openSettings">
          <PhGearSix :size="19" weight="regular" />
        </button>
        <button class="icon-btn hamburger" aria-label="菜单" @click="menuOpen = !menuOpen">
          <PhList v-if="!menuOpen" :size="22" weight="regular" />
          <PhX v-else :size="22" weight="regular" />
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
  gap: 14px;
  height: 60px;
  padding: 0 10px 0 14px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--surface) 82%, transparent);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}

.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.brand-mark {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: var(--ink);
  color: var(--bg);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 700;
}
.brand-name { font-family: var(--font-heading); font-size: 17px; font-weight: 700; letter-spacing: -0.02em; }

.nav-links { display: none; gap: 4px; align-items: center; }
.nav-link {
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
  text-decoration: none;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.nav-link:hover { color: var(--ink); }
.nav-link.active { background: var(--accent-soft); color: var(--accent-deep); }

.nav-actions { display: flex; align-items: center; gap: 8px; }
.nav-add { gap: 6px; }
.icon-btn {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--ink-soft);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.icon-btn:hover { background: var(--surface-soft); color: var(--ink); }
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

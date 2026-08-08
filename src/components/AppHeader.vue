<script setup>
import { ref } from 'vue';
import { PhPlus } from '@phosphor-icons/vue';
import { useUI } from '../composables/useUI';

const ui = useUI();
const menuOpen = ref(false);
const logoUrl = import.meta.env.BASE_URL + 'favicon.svg';
</script>

<template>
  <header class="app-header">
    <nav class="pill-nav" aria-label="主导航">
      <router-link to="/" class="pill-logo" @click="menuOpen = false" aria-label="今日">
        <img :src="logoUrl" alt="知识流" />
      </router-link>

      <div class="pill-nav-items desktop-only">
        <ul class="pill-list">
          <li class="pill-item">
            <router-link
              to="/"
              class="pill"
              :class="{ 'is-active': $route.path === '/' }"
              :aria-current="$route.path === '/' ? 'page' : undefined"
            >
              <span class="hover-circle" aria-hidden="true"></span>
              <span class="label-stack">
                <span class="pill-label">Today</span>
                <span class="pill-label-hover" aria-hidden="true">Today</span>
              </span>
            </router-link>
          </li>
          <li class="pill-item">
            <router-link
              to="/library"
              class="pill"
              :class="{ 'is-active': $route.path === '/library' }"
              :aria-current="$route.path === '/library' ? 'page' : undefined"
            >
              <span class="hover-circle" aria-hidden="true"></span>
              <span class="label-stack">
                <span class="pill-label">Shelf</span>
                <span class="pill-label-hover" aria-hidden="true">Shelf</span>
              </span>
            </router-link>
          </li>
          <li class="pill-item">
            <button type="button" class="pill" @click="ui.openSettings">
              <span class="hover-circle" aria-hidden="true"></span>
              <span class="label-stack">
                <span class="pill-label">Settings</span>
                <span class="pill-label-hover" aria-hidden="true">Settings</span>
              </span>
            </button>
          </li>
        </ul>
      </div>

      <div class="pill-nav-add desktop-only">
        <button type="button" class="nav-add" @click="ui.openSave" aria-label="添加帖子">
          <span class="hover-circle" aria-hidden="true"></span>
          <span class="label-stack">
            <span class="pill-label"><PhPlus :size="16" weight="bold" />Add Post</span>
            <span class="pill-label-hover" aria-hidden="true"><PhPlus :size="16" weight="bold" />Add Post</span>
          </span>
        </button>
      </div>

      <button
        type="button"
        class="nav-add nav-add-mobile mobile-only"
        @click="ui.openSave"
        aria-label="添加帖子"
      >
        <span class="hover-circle" aria-hidden="true"></span>
        <span class="label-stack">
          <span class="pill-label"><PhPlus :size="16" weight="bold" />Add Post</span>
          <span class="pill-label-hover" aria-hidden="true"><PhPlus :size="16" weight="bold" />Add Post</span>
        </span>
      </button>

      <button
        class="mobile-menu-button mobile-only"
        aria-label="菜单"
        :class="{ open: menuOpen }"
        @click="menuOpen = !menuOpen"
      >
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
    </nav>

    <!-- 移动端全屏菜单 -->
    <Transition name="menu">
      <div v-if="menuOpen" class="menu-overlay" @click.self="menuOpen = false">
        <nav class="menu-links" aria-label="移动端导航">
          <router-link to="/" class="menu-link" @click="menuOpen = false">今日</router-link>
          <router-link to="/library" class="menu-link" @click="menuOpen = false">全部内容</router-link>
          <button type="button" class="menu-link" @click="menuOpen = false; ui.openSettings()">设置</button>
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
  padding: 30px 16px 30px;
  background: var(--bg);
  pointer-events: none;
}
.pill-nav {
  pointer-events: auto;
  width: max-content;
  margin: 0 auto;
  display: flex;
  align-items: center;
  animation: nav-in 0.6s var(--ease-out-expo) both;
}
@keyframes nav-in {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: none; }
}

.pill-logo {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--nav-bg);
  padding: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: transform 0.5s var(--ease-out-expo);
}
.pill-logo:hover { transform: rotate(360deg); }
.pill-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.pill-nav-items {
  position: relative;
  display: flex;
  align-items: center;
  height: 42px;
  background: var(--nav-bg);
  border-radius: 9999px;
}
.pill-nav-add {
  position: relative;
  display: flex;
  align-items: center;
  height: 42px;
  padding: 3px;
  background: var(--nav-bg);
  border-radius: 9999px;
}
.pill-list {
  list-style: none;
  display: flex;
  align-items: stretch;
  gap: 3px;
  margin: 0;
  padding: 3px;
  height: 100%;
}
.pill-item {
  position: relative;
  display: flex;
  height: 100%;
}
.pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 18px;
  border: none;
  background: var(--nav-pill-bg);
  color: var(--nav-pill-text);
  border-radius: 9999px;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.2px;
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
  bottom: -40px;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: var(--nav-hover-bg);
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
  color: var(--nav-hover-text);
  transform: translateY(200%);
}
.pill:hover .pill-label { transform: translateY(-200%); }
.pill:hover .pill-label-hover { transform: translateY(0); }

.nav-add {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 36px;
  padding: 0 18px;
  margin: 0;
  border: none;
  border-radius: 9999px;
  background: var(--nav-pill-bg);
  color: var(--nav-pill-text);
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-out-expo);
}
.nav-add:active { transform: scale(0.97); }
.nav-add .label-stack { display: inline-flex; align-items: center; }
.nav-add .pill-label,
.nav-add .pill-label-hover { display: inline-flex; align-items: center; gap: 7px; }
.nav-add:hover .hover-circle { transform: translateX(-50%) scale(1); }
.nav-add:hover .pill-label { transform: translateY(-200%); }
.nav-add:hover .pill-label-hover { transform: translateY(0); }
.nav-add-mobile { margin: 0 0 0 8px; }

.mobile-menu-button {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--nav-bg);
  border: none;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  padding: 0;
  position: relative;
}
.hamburger-line {
  width: 16px;
  height: 2px;
  background: var(--nav-pill-bg);
  border-radius: 1px;
  transition: transform 0.3s var(--ease-out-expo);
  transform-origin: center;
}
.mobile-menu-button.open .hamburger-line:nth-child(1) { transform: rotate(45deg) translateY(3px); }
.mobile-menu-button.open .hamburger-line:nth-child(2) { transform: rotate(-45deg) translateY(-3px); }

.mobile-only { display: none; }
@media (max-width: 767px) {
  .desktop-only { display: none; }
  .mobile-only { display: flex; }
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
  background: none;
  border: none;
  cursor: pointer;
  opacity: 0;
  transform: translateY(16px);
  animation: menu-item-in 0.45s var(--ease-out-expo) forwards;
}
.menu-link:nth-child(1) { animation-delay: 80ms; }
.menu-link:nth-child(2) { animation-delay: 140ms; }
.menu-link:nth-child(3) { animation-delay: 200ms; }
@keyframes menu-item-in {
  to { opacity: 1; transform: translateY(0); }
}
.menu-enter-active, .menu-leave-active { transition: opacity var(--duration-base) var(--ease-out-expo); }
.menu-enter-from, .menu-leave-to { opacity: 0; }
</style>

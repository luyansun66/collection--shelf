<script setup>
import { ref } from 'vue';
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
                <span class="pill-label">今日</span>
                <span class="pill-label-hover" aria-hidden="true">今日</span>
              </span>
            </router-link>
            <span v-if="$route.path === '/'" class="pill-active-dot" aria-hidden="true"></span>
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
                <span class="pill-label">全部</span>
                <span class="pill-label-hover" aria-hidden="true">全部</span>
              </span>
            </router-link>
            <span v-if="$route.path === '/library'" class="pill-active-dot" aria-hidden="true"></span>
          </li>
          <li class="pill-item">
            <button type="button" class="pill" @click="ui.openSettings">
              <span class="hover-circle" aria-hidden="true"></span>
              <span class="label-stack">
                <span class="pill-label">设置</span>
                <span class="pill-label-hover" aria-hidden="true">设置</span>
              </span>
            </button>
          </li>
        </ul>
      </div>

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
  padding: 14px 16px 0;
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
  background: #121212;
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
  background: #121212;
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
  background: #F5F5F5;
  color: #000;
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
  bottom: -38%;
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: #121212;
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
  color: #fff;
  transform: translateY(120%);
}
.pill:hover .pill-label { transform: translateY(-120%); }
.pill:hover .pill-label-hover { transform: translateY(0); }
.pill-active-dot {
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #121212;
}

.mobile-menu-button {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #121212;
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
  background: #F5F5F5;
  border-radius: 1px;
  transition: transform 0.3s var(--ease-out-expo);
  transform-origin: center;
}
.mobile-menu-button.open .hamburger-line:nth-child(1) { transform: rotate(45deg) translateY(3px); }
.mobile-menu-button.open .hamburger-line:nth-child(2) { transform: rotate(-45deg) translateY(-3px); }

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

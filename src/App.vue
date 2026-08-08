<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
import { RouterView } from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import SplashCursor from './components/SplashCursor.vue';
import ToastHost from './components/ToastHost.vue';
import SavePostModal from './components/SavePostModal.vue';
import PostDetail from './components/PostDetail.vue';
import SettingsModal from './components/SettingsModal.vue';
import { useUI } from './composables/useUI';
import { initDB, migrateLegacyPosts } from './db';
import { initTheme } from './composables/useTheme';

const ui = useUI();

// 初始化数据库并应用主题（浅色/深色/跟随系统）
onMounted(async () => {
  try {
    await initDB();
    await migrateLegacyPosts();
    await initTheme();
  } catch (e) {
    console.error('数据库初始化失败:', e);
  }
});

onBeforeUnmount(() => {});
</script>

<template>
  <a href="#main-content" class="skip-link">跳到主要内容</a>
  <SplashCursor />
  <AppHeader />

  <main id="main-content">
    <RouterView />
  </main>

  <SavePostModal v-if="ui.saveOpen" @close="ui.closeSave" @saved="ui.closeSave" />
  <PostDetail
    v-if="ui.detailPost"
    :post="ui.detailPost"
    :visible="ui.detailVisible"
    @close="ui.closeDetail"
  />
  <SettingsModal v-if="ui.settingsOpen" @close="ui.closeSettings" />
  <ToastHost />
  <div class="grain" aria-hidden="true"></div>
</template>

<style scoped>
main {
  min-height: 100dvh;
}
</style>

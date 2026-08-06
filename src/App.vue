<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
import { RouterView } from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import FloatingAddButton from './components/FloatingAddButton.vue';
import ToastHost from './components/ToastHost.vue';
import SavePostModal from './components/SavePostModal.vue';
import PostDetail from './components/PostDetail.vue';
import SettingsModal from './components/SettingsModal.vue';
import { useUI } from './composables/useUI';
import { initDB, migrateLegacyPosts } from './db';

const ui = useUI();

// 读取当前主题，供 CSS 变量与系统偏好同步（未来可加手动切换）
onMounted(async () => {
  try {
    await initDB();
    await migrateLegacyPosts();
  } catch (e) {
    console.error('数据库初始化失败:', e);
  }
});

onBeforeUnmount(() => {});
</script>

<template>
  <a href="#main-content" class="skip-link">跳到主要内容</a>
  <AppHeader />
  <FloatingAddButton />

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

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { PhMagnifyingGlass, PhPlus, PhCaretDown } from '@phosphor-icons/vue';
import PostCard from '../components/PostCard.vue';
import { postDB } from '../db';
import { useUI } from '../composables/useUI';

const ui = useUI();
const loading = ref(true);
const allPosts = ref([]);
const filtered = ref([]);
const searchQ = ref('');
const statusFilter = ref('all');
const intentFilter = ref('all');
const platformFilter = ref('all');
const sortOrder = ref('newest');

const load = async () => {
  loading.value = true;
  try {
    allPosts.value = await postDB.getAll();
    applyFilters();
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  let p = [...allPosts.value];
  if (statusFilter.value !== 'all') p = p.filter((x) => x.status === statusFilter.value);
  if (intentFilter.value !== 'all') p = p.filter((x) => x.intent === intentFilter.value);
  if (platformFilter.value !== 'all') p = p.filter((x) => x.platform === platformFilter.value);
  if (searchQ.value.trim()) {
    const kw = searchQ.value.toLowerCase();
    p = p.filter((x) =>
      (x.title || '').toLowerCase().includes(kw) ||
      (x.digest || '').toLowerCase().includes(kw) ||
      (x.tags || []).some((t) => t.toLowerCase().includes(kw))
    );
  }
  p.sort((a, b) => sortOrder.value === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  filtered.value = p;
};

onMounted(() => {
  load();
  window.addEventListener('kb:data-changed', load);
});
onBeforeUnmount(() => {
  window.removeEventListener('kb:data-changed', load);
});
</script>

<template>
  <div class="library-page">
    <header class="library-head" v-reveal>
      <h1 class="library-title">All Collections</h1>
      <p class="library-sub">Where saving becomes understanding.</p>
    </header>

    <div class="library-toolbar" v-reveal>
      <div class="search-box">
        <PhMagnifyingGlass :size="16" weight="regular" class="search-icon" />
        <input
          v-model="searchQ"
          type="text"
          placeholder="搜索标题、标签、笔记..."
          class="input search-input"
          aria-label="搜索帖子"
          @input="applyFilters"
        />
      </div>
      <div class="select-wrap">
        <select v-model="statusFilter" class="select toolbar-select" @change="applyFilters" aria-label="状态筛选">
          <option value="all">状态</option>
          <option value="queued">待读</option>
          <option value="reading">在读</option>
          <option value="digested">已消化</option>
          <option value="archived">已归档</option>
        </select>
        <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
      </div>
      <div class="select-wrap">
        <select v-model="intentFilter" class="select toolbar-select" @change="applyFilters" aria-label="用途筛选">
          <option value="all">用途</option>
          <option value="want-read">想读</option>
          <option value="reference">参考</option>
          <option value="material">素材</option>
        </select>
        <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
      </div>
      <div class="select-wrap">
        <select v-model="platformFilter" class="select toolbar-select" @change="applyFilters" aria-label="平台筛选">
          <option value="all">全部平台</option>
          <option value="xiaohongshu">小红书</option>
          <option value="youtube">YouTube</option>
          <option value="x">X</option>
          <option value="other">其他</option>
        </select>
        <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
      </div>
      <div class="select-wrap">
        <select v-model="sortOrder" class="select toolbar-select" @change="applyFilters" aria-label="排序">
          <option value="newest">最新收藏</option>
          <option value="oldest">最早收藏</option>
        </select>
        <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
      </div>
    </div>

    <div v-if="loading" class="library-grid" aria-label="正在加载">
      <div v-for="n in 6" :key="n" class="skeleton library-skeleton"></div>
    </div>

    <div v-else-if="filtered.length === 0" class="empty-state">
      <div class="empty-icon">
        <PhMagnifyingGlass :size="32" weight="thin" />
      </div>
      <h2 class="empty-title">
        {{ allPosts.length === 0 ? '还没有收藏' : '没有匹配的内容' }}
      </h2>
      <p class="empty-text">
        {{ allPosts.length === 0 ? '把值得回看的帖子存进来，开始建立你的知识流。' : '换个关键词或筛选条件试试。' }}
      </p>
      <button v-if="allPosts.length === 0" class="btn btn-primary" style="margin-top: 18px" @click="ui.openSave">
        <PhPlus :size="16" weight="bold" />
        添加第一篇
      </button>
    </div>

    <div v-else class="library-grid">
      <PostCard v-for="post in filtered" :key="post.id" :post="post" />
    </div>
  </div>
</template>

<style scoped>
.library-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 42px 20px 96px;
}
.library-head {
  margin-bottom: 60px;
  text-align: center;
}
.library-title {
  margin: 0 0 8px;
  font-size: 43px;
  font-family: 'Space Grotesk', var(--font-heading);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

/* 空状态图标：与一级页一致，G1 紫蓝渐变 60% + 白色图标 */
.library-page .empty-icon {
  background: linear-gradient(180deg, rgba(134, 59, 255, 0.6), rgba(71, 191, 255, 0.6));
  color: #FFFFFF;
}

.library-sub {
  margin: 0;
  color: var(--ink-soft);
  font-family: 'Space Grotesk', var(--font-body);
  font-weight: 400;
  font-size: 15px;
}

.library-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 35px;
}
.search-box { position: relative; flex: 0 1 500px; min-width: 220px; }
.search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-faint);
  pointer-events: none;
}
.search-input { padding-left: 38px; }
.toolbar-select {
  width: auto;
  text-align: center;
}
.toolbar-select option { text-align: center; }

/* 玻璃质感：搜索框 + 筛选下拉 */
.search-input,
.toolbar-select {
  background: #FFFFFF;
  border: 1px solid rgba(18, 18, 18, 0.1);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 2px 4px -2px rgba(255, 255, 255, 0.85),
    0 0 0 1px rgba(18, 18, 18, 0.05),
    0 2px 8px rgba(18, 18, 18, 0.06),
    0 10px 30px rgba(18, 18, 18, 0.09);
  -webkit-backdrop-filter: blur(10px) saturate(160%);
  backdrop-filter: blur(10px) saturate(160%);
}
.search-input:focus,
.toolbar-select:focus {
  border-color: rgba(18, 18, 18, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 2px 4px -2px rgba(255, 255, 255, 0.85),
    0 2px 8px rgba(18, 18, 18, 0.06),
    0 10px 30px rgba(18, 18, 18, 0.09);
}

[data-theme='dark'] .search-input,
[data-theme='dark'] .toolbar-select {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.06));
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 2px 6px rgba(0, 0, 0, 0.3),
    0 10px 28px rgba(0, 0, 0, 0.35);
}
[data-theme='dark'] .search-input:focus,
[data-theme='dark'] .toolbar-select:focus {
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 10px 28px rgba(0, 0, 0, 0.35);
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 22px;
}
.library-skeleton { height: 300px; }

@media (max-width: 640px) {
  .library-page { padding: 36px 16px 80px; }
  .toolbar-select { flex: 1; min-width: 120px; }
}
</style>

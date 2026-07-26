<template>
  <div class="min-h-screen pb-8">
    <!-- 顶部导航 -->
    <header class="bg-[#FCFAF4] border-b border-gray-200 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900" style="font-family: 'Agbalumo', sans-serif;">Knowledge Repository</h1>
        <div class="flex gap-3">
          <router-link
            to="/add"
            class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition"
          >
            + 添加帖子
          </router-link>
          <router-link
            to="/settings"
            class="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            设置
          </router-link>
        </div>
      </div>
    </header>

    <!-- 工具栏 -->
    <div class="max-w-7xl mx-auto px-4 mt-6">
      <div class="w-1/2 mx-auto flex flex-wrap gap-3">
        <!-- 搜索框 -->
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索标题、标签、笔记..."
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-['Microsoft_YaHei'] text-xs text-gray-700/50"
          @input="handleSearch"
        />

        <!-- 平台筛选 -->
        <select
          v-model="platformFilter"
          class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-['Microsoft_YaHei'] text-xs text-gray-700/50"
          @change="handleFilter"
        >
          <option value="all">全部平台</option>
          <option value="xiaohongshu">小红书</option>
          <option value="youtube">YouTube</option>
          <option value="x">X (Twitter)</option>
          <option value="other">其他</option>
        </select>

        <!-- 已读筛选 -->
        <select
          v-model="readFilter"
          class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-['Microsoft_YaHei'] text-xs text-gray-700/50"
          @change="handleFilter"
        >
          <option value="all">全部</option>
          <option value="read">已读</option>
          <option value="unread">未读</option>
        </select>

        <!-- 排序 -->
        <select
          v-model="sortOrder"
          class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-['Microsoft_YaHei'] text-xs text-gray-700/50"
          @change="handleSort"
        >
          <option value="newest">最新收藏</option>
          <option value="oldest">最早收藏</option>
        </select>
      </div>
    </div>

    <!-- 帖子网格 -->
    <div class="max-w-7xl mx-auto px-4 mt-6">
      <div v-if="filteredPosts.length === 0" class="text-center py-16">
        <p class="text-gray-500 text-lg">还没有收藏帖子</p>
        <router-link
          to="/add"
          class="inline-block mt-4 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition"
        >
          添加第一篇
        </router-link>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <PostCard
          v-for="post in filteredPosts"
          :key="post.id"
          :post="post"
          @update="handlePostUpdate"
          @click="handlePostClick"
        />
      </div>
    </div>

    <!-- 随机推荐弹窗 -->
    <div
      v-if="showRecommendModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="closeRecommendModal"
    >
      <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <h2 class="text-xl font-bold text-gray-900 mb-4">📚 发现一篇未读收藏</h2>

        <div v-if="recommendedPost" class="mb-6">
          <!-- 缩略图 -->
          <div class="w-full h-48 rounded-lg overflow-hidden mb-4">
            <img
              v-if="recommendedPost.thumbnail"
              :src="recommendedPost.thumbnail"
              :alt="recommendedPost.title"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full bg-gray-200 flex items-center justify-center">
              <span class="text-gray-400 text-6xl">📝</span>
            </div>
          </div>

          <!-- 标题 -->
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            {{ recommendedPost.title }}
          </h3>

          <!-- 提示 -->
          <p class="text-sm text-gray-600">
            已收藏 {{ getDaysAgo(recommendedPost.createdAt) }} 天，要不要看看？
          </p>
        </div>

        <!-- 按钮 -->
        <div class="flex gap-3">
          <button
            @click="closeRecommendModal"
            class="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            稍后
          </button>
          <button
            @click="viewRecommended"
            class="flex-1 px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium"
          >
            查看
          </button>
        </div>
      </div>
    </div>

    <!-- 帖子详情弹窗 -->
    <PostDetail
      :post="selectedPost"
      :visible="showDetailModal"
      @close="closeDetailModal"
      @update="handlePostUpdate"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { postDB } from '../db';
import PostCard from '../components/PostCard.vue';
import PostDetail from '../components/PostDetail.vue';

const searchKeyword = ref('');
const platformFilter = ref('all');
const readFilter = ref('all');
const sortOrder = ref('newest');

const allPosts = ref([]);
const filteredPosts = ref([]);

const showRecommendModal = ref(false);
const recommendedPost = ref(null);

const showDetailModal = ref(false);
const selectedPost = ref(null);

onMounted(async () => {
  await loadPosts();
  checkRecommendation();
});

const loadPosts = async () => {
  allPosts.value = await postDB.getAll();
  handleFilter();
};

const checkRecommendation = () => {
  if (Math.random() < 0.2) {
    const post = getRecommendedPost();
    if (post) {
      recommendedPost.value = post;
      showRecommendModal.value = true;
    }
  }
};

const getRecommendedPost = () => {
  const unreadPosts = allPosts.value.filter(p => !p.isRead);
  if (unreadPosts.length === 0) return null;

  const now = Date.now();
  const longUnread = unreadPosts.filter(p =>
    (now - p.createdAt) > 30 * 24 * 60 * 60 * 1000
  );

  const pool = longUnread.length > 0 ? longUnread : unreadPosts;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getDaysAgo = (timestamp) => {
  const days = Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24));
  return days;
};

const closeRecommendModal = () => {
  showRecommendModal.value = false;
};

const viewRecommended = () => {
  if (recommendedPost.value) {
    handlePostClick(recommendedPost.value);
  }
  closeRecommendModal();
};

const handlePostUpdate = async () => {
  await loadPosts();
};

const handlePostClick = (post) => {
  selectedPost.value = post;
  showDetailModal.value = true;
};

const closeDetailModal = () => {
  showDetailModal.value = false;
  selectedPost.value = null;
};

const handleSearch = async () => {
  if (searchKeyword.value.trim() === '') {
    filteredPosts.value = allPosts.value;
  } else {
    filteredPosts.value = await postDB.search(searchKeyword.value);
  }
  applyFiltersAndSort();
};

const handleFilter = () => {
  let posts = allPosts.value;

  // 平台筛选
  if (platformFilter.value !== 'all') {
    posts = posts.filter(p => p.platform === platformFilter.value);
  }

  // 已读筛选
  if (readFilter.value === 'read') {
    posts = posts.filter(p => p.isRead);
  } else if (readFilter.value === 'unread') {
    posts = posts.filter(p => !p.isRead);
  }

  filteredPosts.value = posts;
  handleSort();
};

const handleSort = () => {
  const posts = [...filteredPosts.value];
  if (sortOrder.value === 'newest') {
    posts.sort((a, b) => b.createdAt - a.createdAt);
  } else {
    posts.sort((a, b) => a.createdAt - b.createdAt);
  }
  filteredPosts.value = posts;
};

const applyFiltersAndSort = () => {
  handleFilter();
};
</script>

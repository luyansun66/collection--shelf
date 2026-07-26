<template>
  <div class="min-h-screen pb-8">
    <!-- 顶部导航 -->
    <header class="bg-[#FCFAF4] border-b border-gray-200">
      <div class="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link to="/library" class="text-gray-600 hover:text-gray-900">
          ← 返回
        </router-link>
        <h1 class="text-2xl font-bold text-gray-900">统计与设置</h1>
        <div class="w-16"></div>
      </div>
    </header>

    <!-- 内容 -->
    <div class="max-w-3xl mx-auto px-4 mt-8 space-y-6">
      <!-- 统计看板 -->
      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">📊 统计</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-amber-600 font-mono">{{ stats.total }}</div>
            <div class="text-sm text-gray-600 mt-1">总收藏</div>
          </div>
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-green-600 font-mono">{{ stats.read }}</div>
            <div class="text-sm text-gray-600 mt-1">已读</div>
          </div>
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-gray-600 font-mono">{{ stats.unread }}</div>
            <div class="text-sm text-gray-600 mt-1">未读</div>
          </div>
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-amber-600 font-mono">{{ stats.weeklyRead }}</div>
            <div class="text-sm text-gray-600 mt-1">本周已读</div>
          </div>
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-amber-600 font-mono">{{ stats.monthlyNotes }}</div>
            <div class="text-sm text-gray-600 mt-1">本月笔记</div>
          </div>
          <div class="text-center p-4 border border-gray-100 rounded-xl">
            <div class="text-3xl font-bold text-amber-600 font-mono">{{ stats.consecutiveDays }}</div>
            <div class="text-sm text-gray-600 mt-1">连续天数</div>
          </div>
        </div>

        <!-- 已读率进度条 -->
        <div class="mt-4 p-4 bg-gray-50 rounded-xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-600">已读率</span>
            <span class="text-2xl font-bold text-amber-600 font-mono">{{ stats.readRate }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3">
            <div
              class="bg-gradient-to-r from-amber-600 to-amber-400 h-3 rounded-full transition-all duration-500"
              :style="{ width: stats.readRate + '%' }"
            ></div>
          </div>
        </div>
      </div>

      <!-- 数据管理 -->
      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">💾 数据管理</h2>

        <div class="space-y-3">
          <button
            @click="exportData"
            class="w-full px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium"
          >
            导出数据（JSON）
          </button>

          <div>
            <input
              ref="fileInputRef"
              type="file"
              accept=".json"
              @change="importData"
              class="hidden"
            />
            <button
              @click="$refs.fileInputRef.click()"
              class="w-full px-4 py-3 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              导入数据（JSON）
            </button>
          </div>

          <button
            @click="clearAllData"
            class="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium"
          >
            清空所有数据
          </button>
        </div>
      </div>

      <!-- 关于 -->
      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">ℹ️ 关于</h2>
        <p class="text-gray-600 text-sm leading-relaxed">
          帖子收藏网站 v1.0<br />
          一个帮助你整理和回顾收藏内容的工具。<br />
          数据存储在浏览器本地，请定期导出备份。
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { postDB, db } from '../db';
import { useStats } from '../composables/useStats';

const fileInputRef = ref(null);

const stats = ref({
  total: 0, read: 0, unread: 0,
  weeklyRead: 0, monthlyNotes: 0,
  consecutiveDays: 0, readRate: 0
});

const { calculateStats } = useStats();

onMounted(async () => {
  stats.value = await calculateStats();
});

const exportData = async () => {
  try {
    const posts = await postDB.getAll();
    const settings = await db.settings.get('main');
    const statsData = await db.stats.get('main');

    const data = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      posts,
      settings,
      stats: statsData
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `bookmark-backup-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    alert('导出成功！');
  } catch (error) {
    console.error('导出失败:', error);
    alert('导出失败，请重试');
  }
};

const importData = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data.version || !data.posts) {
      alert('无效的备份文件');
      return;
    }

    if (!confirm('导入数据会覆盖当前所有数据，确定继续吗？')) return;

    await db.posts.clear();
    await db.settings.clear();
    await db.stats.clear();

    if (data.posts && data.posts.length > 0) {
      await db.posts.bulkAdd(data.posts);
    }
    if (data.settings) {
      await db.settings.put(data.settings);
    }
    if (data.stats) {
      await db.stats.put(data.stats);
    }

    alert('导入成功！页面将刷新。');
    window.location.reload();
  } catch (error) {
    console.error('导入失败:', error);
    alert('导入失败，请检查文件格式');
  } finally {
    event.target.value = '';
  }
};

const clearAllData = async () => {
  if (!confirm('确定清空所有数据吗？此操作不可恢复！')) return;
  if (!confirm('再次确认：真的要清空所有数据吗？')) return;

  try {
    await db.posts.clear();
    await db.settings.clear();
    await db.stats.clear();

    alert('已清空所有数据！页面将刷新。');
    window.location.reload();
  } catch (error) {
    console.error('清空失败:', error);
    alert('清空失败，请重试');
  }
};
</script>

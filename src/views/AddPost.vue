<template>
  <div class="min-h-screen pb-8">
    <!-- 顶部导航 -->
    <header class="bg-[#FCFAF4] border-b border-gray-200">
      <div class="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link to="/library" class="text-gray-600 hover:text-gray-900">
          ← 返回
        </router-link>
        <h1 class="text-2xl font-bold text-gray-900">添加帖子</h1>
        <div class="w-16"></div>
      </div>
    </header>

    <!-- 表单 -->
    <div class="max-w-3xl mx-auto px-4 mt-8">
      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <form @submit.prevent="handleSubmit">
          <!-- 链接输入 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              帖子链接 *
            </label>
            <div class="flex gap-2">
              <input
                v-model="formData.url"
                type="url"
                required
                placeholder="粘贴小红书、YouTube、X 等平台的帖子链接"
                class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                @click="fetchMetadata"
                :disabled="isFetching || !formData.url"
                class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                {{ isFetching ? '抓取中...' : '自动填充' }}
              </button>
            </div>
          </div>

          <!-- 标题 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              标题 *
            </label>
            <input
              v-model="formData.title"
              type="text"
              required
              placeholder="帖子标题"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <!-- 作者 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              作者
            </label>
            <input
              v-model="formData.author"
              type="text"
              placeholder="作者名称"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <!-- 缩略图 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              缩略图
            </label>
            <input
              v-model="formData.thumbnail"
              type="url"
              placeholder="图片 URL（自动抓取或手动输入）"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div v-if="formData.thumbnail" class="mt-3">
              <img :src="formData.thumbnail" alt="预览" class="w-32 h-32 object-cover rounded-lg" />
            </div>
          </div>

          <!-- 标签选择 -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-2">
              <label class="block text-sm font-medium text-gray-700">标签</label>
              <button type="button" @click="showTagModal = true" class="text-sm text-amber-600 hover:text-amber-700 font-medium">
                管理标签
              </button>
            </div>

            <!-- 预设标签复选框 -->
            <div class="flex flex-wrap gap-2 mb-3">
              <label
                v-for="tag in presetTags"
                :key="tag"
                class="inline-flex items-center cursor-pointer"
              >
                <input
                  type="checkbox"
                  :value="tag"
                  v-model="formData.tags"
                  class="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                />
                <span class="ml-2 text-sm text-gray-700">{{ tag }}</span>
              </label>
            </div>

            <!-- 已选标签列表 -->
            <div v-if="formData.tags.length > 0" class="flex flex-wrap gap-1.5">
              <span
                v-for="tag in formData.tags"
                :key="tag"
                class="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 rounded-md text-sm"
              >
                {{ tag }}
                <button type="button" @click="removeTag(tag)" class="text-amber-500 hover:text-amber-700 font-bold leading-none">×</button>
              </span>
            </div>
          </div>

          <!-- 管理标签弹窗 -->
          <div v-if="showTagModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="showTagModal = false">
            <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[80vh] overflow-y-auto">
              <h3 class="text-lg font-bold text-gray-900 mb-5">管理标签</h3>

              <!-- 预设标签列表 -->
              <div class="mb-5">
                <p class="text-sm font-medium text-gray-700 mb-2">预设标签</p>
                <div v-if="presetTags.length === 0" class="text-sm text-gray-400 text-center py-3">暂无预设标签</div>
                <div v-else class="space-y-1.5">
                  <div v-for="(tag, index) in presetTags" :key="tag" class="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
                    <span class="text-sm text-gray-700">{{ tag }}</span>
                    <button type="button" @click="deletePresetTag(index)" class="text-red-400 hover:text-red-600 text-xs font-medium">删除</button>
                  </div>
                </div>
              </div>

              <!-- 添加预设标签 -->
              <div class="mb-5">
                <p class="text-sm font-medium text-gray-700 mb-2">添加预设标签</p>
                <div class="flex gap-2">
                  <input v-model="newPresetInput" type="text" placeholder="输入标签名称" class="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" @keyup.enter="addPresetTag" />
                  <button type="button" @click="addPresetTag" class="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700 whitespace-nowrap">添加</button>
                </div>
              </div>

              <!-- 自定义标签（仅当前帖子） -->
              <div class="mb-5">
                <p class="text-sm font-medium text-gray-700 mb-2">自定义标签 <span class="text-gray-400 font-normal">（仅当前帖子）</span></p>
                <div class="flex gap-2">
                  <input v-model="customTagInput" type="text" placeholder="输入临时标签" class="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" @keyup.enter="addCustomTagFromModal" />
                  <button type="button" @click="addCustomTagFromModal" class="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 whitespace-nowrap">添加</button>
                </div>
              </div>

              <button type="button" @click="showTagModal = false" class="w-full px-4 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium">完成</button>
            </div>
          </div>

          <!-- 平台 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              平台
            </label>
            <select
              v-model="formData.platform"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="xiaohongshu">小红书</option>
              <option value="youtube">YouTube</option>
              <option value="x">X (Twitter)</option>
              <option value="other">其他</option>
              <option value="__custom__">自定义...</option>
            </select>
            <input
              v-if="formData.platform === '__custom__'"
              v-model="customPlatform"
              type="text"
              placeholder="输入平台名称（如 Bilibili、知乎等）"
              class="w-full mt-2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <!-- 提交按钮 -->
          <div class="flex gap-3">
            <router-link
              to="/library"
              class="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-center font-medium"
            >
              取消
            </router-link>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="flex-1 px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium disabled:opacity-50"
            >
              {{ isSubmitting ? '保存中...' : '保存' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { postDB, settingsDB } from '../db';

const router = useRouter();

const formData = ref({
  url: '',
  title: '',
  author: '',
  thumbnail: '',
  tags: [],
  platform: 'other'
});

const presetTags = ref([]);
const customTagInput = ref('');
const showTagModal = ref(false);
const newPresetInput = ref('');
const customPlatform = ref('');
const isFetching = ref(false);
const isSubmitting = ref(false);

onMounted(async () => {
  const settings = await settingsDB.get();
  presetTags.value = settings.presetTags || [];
});

// 标签管理
const addCustomTagFromModal = () => {
  const tag = customTagInput.value.trim();
  if (!tag || formData.value.tags.includes(tag)) return;
  formData.value.tags.push(tag);
  customTagInput.value = '';
};

const removeTag = (tag) => {
  const idx = formData.value.tags.indexOf(tag);
  if (idx !== -1) formData.value.tags.splice(idx, 1);
};

const addPresetTag = async () => {
  const tag = newPresetInput.value.trim();
  if (!tag || presetTags.value.includes(tag)) return;
  presetTags.value.push(tag);
  await settingsDB.update({ presetTags: presetTags.value });
  newPresetInput.value = '';
};

const deletePresetTag = async (index) => {
  if (!confirm(`删除预设标签「${presetTags.value[index]}」？`)) return;
  presetTags.value.splice(index, 1);
  await settingsDB.update({ presetTags: presetTags.value });
};

const detectPlatform = (url) => {
  if (url.includes('xiaohongshu.com') || url.includes('xhslink.com')) return 'xiaohongshu';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('twitter.com') || url.includes('x.com')) return 'x';
  return 'other';
};

const fetchMetadata = async () => {
  if (!formData.value.url) return;

  isFetching.value = true;

  try {
    // 自动识别平台
    formData.value.platform = detectPlatform(formData.value.url);

    // 尝试抓取元数据（简化版，实际可能受跨域限制）
    // 这里只做基础的 URL 解析和平台识别
    // 完整实现需要后端代理或使用 CORS 代理

    // 如果抓取失败，提示用户手动填写
    alert('自动抓取功能受跨域限制，请手动填写标题和缩略图。\n\n提示：可以从原网页复制标题和图片链接。');

  } catch (error) {
    console.error('抓取失败:', error);
    alert('抓取失败，请手动填写信息');
  } finally {
    isFetching.value = false;
  }
};

const handleSubmit = async () => {
  isSubmitting.value = true;

  try {
    // 解析平台值（自定义平台用输入文本）
    let platform = formData.value.platform;
    if (platform === '__custom__') {
      platform = customPlatform.value.trim() || '其他';
    }

    const postData = {
      url: String(formData.value.url || ''),
      title: String(formData.value.title || ''),
      author: String(formData.value.author || ''),
      thumbnail: String(formData.value.thumbnail || ''),
      tags: (formData.value.tags || []).map(String),
      platform: String(platform)
    };

    const id = await postDB.add(postData);

    alert('添加成功！');
    router.push('/library');
  } catch (error) {
    console.error('保存失败详细信息:', error);
    console.error('错误名称:', error.name);
    console.error('错误消息:', error.message);
    alert('保存失败：' + (error.message || '未知错误') + '\n\n常见原因：\n1. 隐私/无痕模式下 IndexedDB 不可用\n2. 浏览器版本过旧');
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-container">
      <!-- 顶部栏 -->
      <div class="modal-header">
        <div class="flex gap-4">
          <button
            :class="['tab-btn', { active: activeTab === 'info' }]"
            @click="activeTab = 'info'"
          >📋 信息</button>
          <button
            :class="['tab-btn', { active: activeTab === 'notes' }]"
            @click="activeTab = 'notes'"
          >📝 笔记 <span v-if="localNotes.length" class="note-count">{{ localNotes.length }}</span></button>
        </div>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="modal-body">
        <!-- ========== 信息标签页 ========== -->
        <div v-if="activeTab === 'info'">
          <!-- 非编辑模式 -->
          <div v-if="!isEditing">
            <!-- 缩略图 -->
            <div class="detail-thumb">
              <img v-if="localPost.thumbnail" :src="localPost.thumbnail" :alt="localPost.title" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full bg-gray-200 flex items-center justify-center">
                <span class="text-6xl">📝</span>
              </div>
            </div>

            <div class="detail-body">
              <h2 class="detail-title">{{ localPost.title || '未命名' }}</h2>

              <div class="detail-meta">
                <div class="meta-row"><span class="meta-label">平台</span><span class="meta-value">{{ platformLabel }}</span></div>
                <div class="meta-row"><span class="meta-label">作者</span><span class="meta-value">{{ localPost.author || '未知' }}</span></div>
                <div class="meta-row"><span class="meta-label">收藏时间</span><span class="meta-value">{{ fullDate }}</span></div>
                <div v-if="localPost.readAt" class="meta-row"><span class="meta-label">已读时间</span><span class="meta-value">{{ readDate }}</span></div>
                <div class="meta-row">
                  <span class="meta-label">状态</span>
                  <button
                    :class="['status-toggle', localPost.isRead ? 'status-read' : 'status-unread']"
                    @click="toggleReadStatus"
                  >
                    {{ localPost.isRead ? '✓ 已读' : '○ 未读' }}
                    <span class="toggle-hint">点击切换</span>
                  </button>
                </div>
              </div>

              <!-- 标签 -->
              <div class="detail-section">
                <h4 class="section-title">标签</h4>
                <div v-if="localPost.tags && localPost.tags.length" class="flex flex-wrap gap-2">
                  <span v-for="tag in localPost.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <span v-else class="text-gray-400 text-sm">无标签</span>
              </div>

              <!-- 操作按钮 -->
              <div class="detail-actions">
                <a
                  :href="localPost.url"
                  target="_blank"
                  rel="noopener"
                  class="btn btn-primary"
                  @click="markReadOnVisit"
                >
                  🔗 访问原链接
                </a>
                <button @click="toggleReadStatus" class="btn btn-outline">
                  {{ localPost.isRead ? '○ 标记未读' : '✓ 标记已读' }}
                </button>
                <button @click="startEditing" class="btn btn-outline">✏️ 编辑</button>
                <button @click="handleDelete" class="btn btn-danger">🗑️ 删除</button>
              </div>
            </div>
          </div>

          <!-- 编辑模式 -->
          <div v-else class="p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">编辑帖子</h3>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input v-model="editTitle" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none" />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">平台</label>
                <select v-model="editPlatform" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none">
                  <option value="xiaohongshu">小红书</option>
                  <option value="youtube">YouTube</option>
                  <option value="x">X (Twitter)</option>
                  <option value="other">其他</option>
                  <option value="__custom__">自定义...</option>
                </select>
                <input v-if="editPlatform === '__custom__'" v-model="editCustomPlatform" type="text" placeholder="输入平台名称（如 Bilibili、知乎等）" class="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none" />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">标签</label>
                <!-- 预设标签复选框 -->
                <div class="flex flex-wrap gap-2 mb-2">
                  <label v-for="tag in presetTags" :key="tag" class="inline-flex items-center cursor-pointer">
                    <input type="checkbox" :value="tag" v-model="editTags" class="w-4 h-4 text-amber-600 rounded" />
                    <span class="ml-1.5 text-sm text-gray-700">{{ tag }}</span>
                  </label>
                </div>
                <!-- 自定义标签输入 -->
                <div class="flex gap-2 mb-2">
                  <input v-model="editCustomTagInput" type="text" placeholder="输入自定义标签..." class="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" @keyup.enter="addEditCustomTag" />
                  <button type="button" @click="addEditCustomTag" class="px-3 py-1.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-sm">添加</button>
                </div>
                <!-- 已选标签列表 -->
                <div v-if="editTags.length > 0" class="flex flex-wrap gap-1.5">
                  <span v-for="tag in editTags" :key="tag" class="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 rounded-md text-sm">
                    {{ tag }}
                    <button type="button" @click="removeEditTag(tag)" class="text-amber-500 hover:text-amber-700 font-bold leading-none">×</button>
                  </span>
                </div>
              </div>
            </div>

            <div class="flex gap-3 mt-6">
              <button @click="cancelEditing" class="flex-1 px-4 py-2 border border-gray-200 hover:bg-gray-50 font-medium">取消</button>
              <button @click="saveEditing" class="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium">保存</button>
            </div>
          </div>
        </div>

        <!-- ========== 笔记标签页 ========== -->
        <div v-if="activeTab === 'notes'" class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-gray-900">笔记 ({{ localNotes.length }})</h3>
            <button v-if="!isAddingNote" @click="addNewNote" class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">
              + 写笔记
            </button>
          </div>

          <!-- 新增笔记 -->
          <div v-if="isAddingNote" class="mb-6">
            <NoteEditor v-model="newNoteContent" placeholder="写你的笔记..." />
            <div class="flex gap-3 mt-3">
              <button @click="cancelNewNote" class="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm font-medium">取消</button>
              <button @click="saveNewNote" class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium" :disabled="!newNoteContent.trim()">保存笔记</button>
            </div>
          </div>

          <!-- 笔记列表 -->
          <div v-if="localNotes.length === 0 && !isAddingNote" class="text-center py-12 text-gray-400">
            <p class="text-4xl mb-2">📝</p>
            <p>还没有笔记</p>
          </div>

          <div v-else class="space-y-4">
            <div v-for="(note, index) in localNotes" :key="note.id" class="note-card">
              <!-- 查看模式 -->
              <div v-if="editingNoteIndex !== index">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-gray-400">{{ formatNoteDate(note.createdAt) }}</span>
                  <div class="flex gap-2">
                    <button @click="editNote(index)" class="text-gray-400 hover:text-gray-600 text-xs">✏️</button>
                    <button @click="deleteNote(index)" class="text-red-400 hover:text-red-600 text-xs">🗑️</button>
                  </div>
                </div>
                <div class="note-content" v-html="note.content"></div>
              </div>

              <!-- 编辑模式 -->
              <div v-else>
                <NoteEditor v-model="editNoteContent" placeholder="编辑笔记..." />
                <div class="flex gap-3 mt-3">
                  <button @click="cancelEditNote" class="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm font-medium">取消</button>
                  <button @click="saveEditNote(index)" class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">保存</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { postDB, settingsDB } from '../db';
import { useSound } from '../composables/useSound';
import NoteEditor from './NoteEditor.vue';

const props = defineProps({
  post: { type: Object, required: true },
  visible: { type: Boolean, default: false }
});
const emit = defineEmits(['close', 'update', 'deleted']);

// Tab 状态
const activeTab = ref('info');

// 编辑状态
const isEditing = ref(false);
const editTitle = ref('');
const editTags = ref([]);
const editCustomTagInput = ref('');
const editPlatform = ref('other');
const editCustomPlatform = ref('');
const presetTags = ref([]);

// 笔记状态
const localNotes = ref([]);
const isAddingNote = ref(false);
const newNoteContent = ref('');
const editingNoteIndex = ref(-1);
const editNoteContent = ref('');

// 本地响应式帖子副本
const localPost = ref({});

// 平台标签
const platformLabel = computed(() => {
  const known = { xiaohongshu: '小红书', youtube: 'YouTube', x: 'X (Twitter)', other: '其他' };
  return known[localPost.value.platform] || localPost.value.platform;
});

// 日期格式化
const fullDate = computed(() => {
  return new Date(localPost.value.createdAt).toLocaleString('zh-CN');
});
const readDate = computed(() => {
  if (!localPost.value.readAt) return '';
  return new Date(localPost.value.readAt).toLocaleString('zh-CN');
});
const formatNoteDate = (ts) => {
  return new Date(ts).toLocaleString('zh-CN');
};

const { playWhooshSound } = useSound();

// 切换已读/未读
const toggleReadStatus = async () => {
  if (!localPost.value.id) return;
  if (localPost.value.isRead) {
    await postDB.markAsUnread(localPost.value.id);
    localPost.value.isRead = false;
    localPost.value.readAt = null;
  } else {
    await postDB.markAsRead(localPost.value.id);
    localPost.value.isRead = true;
    localPost.value.readAt = Date.now();
    playWhooshSound();
  }
  emit('update');
};

// 访问原链接时自动标记已读
const markReadOnVisit = async () => {
  if (!localPost.value.isRead && localPost.value.id) {
    await postDB.markAsRead(localPost.value.id);
    localPost.value.isRead = true;
    localPost.value.readAt = Date.now();
    playWhooshSound();
    emit('update');
  }
};

// 同步初始化 localPost（立即执行，不等异步）
watch(() => props.post, (val) => {
  if (val && Object.keys(val).length) {
    localPost.value = { ...val };
  }
}, { immediate: true });

watch(() => props.visible, async (val) => {
  if (val) {
    activeTab.value = 'info';
    isEditing.value = false;
    isAddingNote.value = false;
    editingNoteIndex.value = -1;
    localNotes.value = props.post?.notes ? [...props.post.notes] : [];

    const settings = await settingsDB.get();
    presetTags.value = settings.presetTags || [];
  }
});

// 编辑功能
const startEditing = () => {
  editTitle.value = localPost.value.title || '';
  editTags.value = localPost.value.tags ? [...localPost.value.tags] : [];
  const known = ['xiaohongshu', 'youtube', 'x', 'other'];
  if (known.includes(localPost.value.platform)) {
    editPlatform.value = localPost.value.platform;
    editCustomPlatform.value = '';
  } else {
    editPlatform.value = '__custom__';
    editCustomPlatform.value = localPost.value.platform;
  }
  isEditing.value = true;
};
const cancelEditing = () => { isEditing.value = false; };
const saveEditing = async () => {
  const id = localPost.value.id;
  if (id == null) {
    console.error('saveEditing: localPost.id is null', localPost.value);
    alert('保存失败：帖子数据不完整，请重新打开弹窗');
    return;
  }
  let platform = editPlatform.value;
  if (platform === '__custom__') {
    platform = editCustomPlatform.value.trim() || '其他';
  }
  try {
    await postDB.update(id, {
      title: String(editTitle.value),
      tags: [...editTags.value],
      platform: String(platform)
    });
    localPost.value.title = editTitle.value;
    localPost.value.tags = [...editTags.value];
    localPost.value.platform = String(platform);
    isEditing.value = false;
    emit('update');
  } catch (e) {
    console.error('saveEditing failed:', e);
    alert('保存失败：' + e.message);
  }
};

// 编辑模式 - 自定义标签
const addEditCustomTag = () => {
  const tag = editCustomTagInput.value.trim();
  if (!tag || editTags.value.includes(tag)) return;
  editTags.value.push(tag);
  editCustomTagInput.value = '';
};
const removeEditTag = (tag) => {
  const idx = editTags.value.indexOf(tag);
  if (idx !== -1) editTags.value.splice(idx, 1);
};

// 删除功能
const handleDelete = async () => {
  if (!localPost.value.id) return;
  if (!confirm('确定删除这篇帖子吗？')) return;
  const id = localPost.value.id;
  await postDB.delete(id);
  emit('update');
  emit('close');
  emit('deleted', id);
};

// 笔记功能
const addNewNote = () => {
  isAddingNote.value = true;
  newNoteContent.value = '';
};
const cancelNewNote = () => {
  isAddingNote.value = false;
  newNoteContent.value = '';
};
const saveNewNote = async () => {
  if (!newNoteContent.value.trim()) return;
  localNotes.value.push({
    id: Date.now().toString(),
    content: newNoteContent.value,
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
  await syncNotes();
  isAddingNote.value = false;
  newNoteContent.value = '';
};

const editNote = (index) => {
  editingNoteIndex.value = index;
  editNoteContent.value = localNotes.value[index].content;
};
const cancelEditNote = () => {
  editingNoteIndex.value = -1;
  editNoteContent.value = '';
};
const saveEditNote = async (index) => {
  localNotes.value[index].content = editNoteContent.value;
  localNotes.value[index].updatedAt = Date.now();
  await syncNotes();
  editingNoteIndex.value = -1;
  editNoteContent.value = '';
};

const deleteNote = async (index) => {
  if (!confirm('确定删除这条笔记吗？')) return;
  localNotes.value.splice(index, 1);
  await syncNotes();
};

const syncNotes = async () => {
  await postDB.update(localPost.value.id, { notes: localNotes.value });
  emit('update');
};
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 100; padding: 20px;
}
.modal-container {
  background: white; border-radius: 16px; width: 100%; max-width: 640px;
  max-height: 90vh; display: flex; flex-direction: column;
  border: 1px solid #E5E5E5;
  box-shadow: 0 20px 60px rgba(0,0,0,0.12);
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f3f4f6;
  flex-shrink: 0;
}
.tab-btn {
  padding: 8px 16px; border-radius: 8px; font-size: 0.9rem;
  font-weight: 500; transition: all 0.2s;
}
.tab-btn.active { background: #FFFBEB; color: #B45309; }
.tab-btn:not(.active) { color: #6b7280; }
.tab-btn:hover:not(.active) { background: #f9fafb; }
.note-count {
  display: inline-block; margin-left: 4px; padding: 1px 6px;
  background: #D97706; color: white; border-radius: 10px;
  font-size: 0.7rem; vertical-align: super;
}
.close-btn {
  width: 32px; height: 32px; display: flex; align-items: center;
  justify-content: center; border-radius: 50%; color: #9ca3af;
  transition: all 0.2s;
}
.close-btn:hover { background: #f3f4f6; color: #4b5563; }

.modal-body { overflow-y: auto; flex: 1; }

.detail-thumb { width: 100%; height: 240px; background: #f3f4f6; }
.detail-body { padding: 20px; }

.detail-title {
  font-family: var(--font-heading);
  font-size: 1.5rem; font-weight: 700; color: #1A1A1A;
  margin: 0 0 12px 0; line-height: 1.4; word-break: break-word;
}

.detail-meta { margin-bottom: 16px; }
.meta-row {
  display: flex; align-items: center; padding: 6px 0;
  border-bottom: 1px solid #f3f4f6;
}
.meta-label { width: 80px; font-size: 0.8rem; color: #9ca3af; flex-shrink: 0; }
.meta-value { font-size: 0.9rem; color: #374151; }

.status-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 2px 10px; border-radius: 6px;
  font-size: 0.8rem; font-weight: 600; cursor: pointer;
  transition: all 0.2s; border: none;
}
.status-toggle:hover { opacity: 0.8; }
.status-toggle .toggle-hint {
  font-size: 0.65rem; font-weight: 400; opacity: 0;
  transition: opacity 0.2s; color: inherit;
}
.status-toggle:hover .toggle-hint { opacity: 0.6; }
.status-read { background: #d1fae5; color: #065f46; }
.status-unread { background: #FFFBEB; color: #B45309; border: 1px solid #FDE68A; }

.detail-section { margin-bottom: 20px; }
.section-title { font-size: 0.85rem; font-weight: 600; color: #6b7280; margin-bottom: 6px; }
.tag {
  display: inline-block; padding: 4px 10px; background: #FFFBEB;
  color: #B45309; border-radius: 6px; font-size: 0.8rem; font-weight: 500;
}

.detail-actions { display: flex; flex-direction: column; gap: 8px; }
.btn {
  display: block; width: 100%; padding: 10px; text-align: center;
  border-radius: 10px; font-size: 0.9rem; font-weight: 500;
  transition: all 0.2s; text-decoration: none; cursor: pointer; border: none;
}
.btn-primary { background: #D97706; color: white; }
.btn-primary:hover { background: #B45309; }
.btn-outline { background: white; color: #374151; border: 1px solid #E5E5E5; }
.btn-outline:hover { background: #F5F5F5; }
.btn-danger { background: white; color: #DC2626; border: 1px solid #FECACA; }
.btn-danger:hover { background: #FEF2F2; }

/* 笔记卡片 */
.note-card {
  background: #f9fafb; border: 1px solid #e5e7eb;
  border-radius: 12px; padding: 14px;
}
.note-content { font-size: 0.88rem; line-height: 1.6; color: #374151; }
.note-content :deep(img) { max-width: 100%; border-radius: 8px; margin: 8px 0; }
.note-content :deep(p) { margin: 0 0 8px; }
.note-content :deep(ul), .note-content :deep(ol) { padding-left: 20px; }
.note-content :deep(h1) { font-size: 1.4rem; font-weight: 700; }
.note-content :deep(h2) { font-size: 1.2rem; font-weight: 700; }
.note-content :deep(h3) { font-size: 1.05rem; font-weight: 600; }
.note-content :deep(blockquote) {
  border-left: 3px solid #D97706; padding-left: 12px; color: #6b7280;
}
</style>

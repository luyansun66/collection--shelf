<template>
  <Transition name="modal">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-container">
        <!-- 顶部栏 -->
        <div class="modal-header">
          <div class="flex gap-2">
            <button
              :class="['tab-btn', { active: activeTab === 'info' }]"
              @click="activeTab = 'info'"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
              信息
            </button>
            <button
              :class="['tab-btn', { active: activeTab === 'notes' }]"
              @click="activeTab = 'notes'"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
              笔记 <span v-if="localNotes.length" class="note-count">{{ localNotes.length }}</span>
            </button>
          </div>
          <button class="close-btn" @click="$emit('close')" aria-label="关闭">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        <div class="modal-body">
          <!-- ========== 信息标签页 ========== -->
          <div v-if="activeTab === 'info'">
            <!-- 非编辑模式 -->
            <div v-if="!isEditing">
              <!-- 缩略图 -->
              <div class="detail-thumb">
                <img v-if="localPost.thumbnail" :src="localPost.thumbnail" :alt="localPost.title" class="w-full h-full object-cover" />
                <div v-else class="thumb-fallback">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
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
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                    访问原链接
                  </a>
                  <button @click="toggleReadStatus" class="btn btn-outline">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                    {{ localPost.isRead ? '标记未读' : '标记已读' }}
                  </button>
                  <button @click="startEditing" class="btn btn-outline">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                    编辑
                  </button>
                  <button @click="handleDelete" class="btn btn-danger">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                    删除
                  </button>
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
              <button v-if="!isAddingNote" @click="addNewNote" class="btn-sm-primary">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                写笔记
              </button>
            </div>

            <!-- 新增笔记 -->
            <div v-if="isAddingNote" class="mb-6">
              <NoteEditor v-model="newNoteContent" placeholder="写你的笔记..." />
              <div class="flex gap-3 mt-3">
                <button @click="cancelNewNote" class="btn-sm-ghost">取消</button>
                <button @click="saveNewNote" class="btn-sm-primary" :disabled="!newNoteContent.trim()">保存笔记</button>
              </div>
            </div>

            <!-- 笔记列表 -->
            <div v-if="localNotes.length === 0 && !isAddingNote" class="notes-empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
              <p>还没有笔记</p>
            </div>

            <div v-else class="space-y-4">
              <div v-for="(note, index) in localNotes" :key="note.id" class="note-card">
                <!-- 查看模式 -->
                <div v-if="editingNoteIndex !== index">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs text-gray-400">{{ formatNoteDate(note.createdAt) }}</span>
                    <div class="flex gap-1">
                      <button @click="editNote(index)" class="note-action" aria-label="编辑笔记">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button @click="deleteNote(index)" class="note-action note-action-danger" aria-label="删除笔记">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                      </button>
                    </div>
                  </div>
                  <div class="note-content" v-html="note.content"></div>
                </div>

                <!-- 编辑模式 -->
                <div v-else>
                  <NoteEditor v-model="editNoteContent" placeholder="编辑笔记..." />
                  <div class="flex gap-3 mt-3">
                    <button @click="cancelEditNote" class="btn-sm-ghost">取消</button>
                    <button @click="saveEditNote(index)" class="btn-sm-primary">保存</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { postDB, settingsDB } from '../db';
import { useSound } from '../composables/useSound';
import { useToast } from '../composables/useToast';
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
const { success, error } = useToast();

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
    error('保存失败:帖子数据不完整,请重新打开');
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
    success('已保存修改');
    emit('update');
  } catch (e) {
    console.error('saveEditing failed:', e);
    error('保存失败:' + e.message);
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
  success('笔记已保存');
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
  success('笔记已更新');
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
  position: fixed; inset: 0; background: rgba(23, 21, 15, 0.5);
  backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  z-index: 100; padding: 20px;
}
.modal-container {
  background: var(--surface); border-radius: var(--radius-xl); width: 100%; max-width: 660px;
  max-height: 90dvh; display: flex; flex-direction: column;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-modal);
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid var(--line);
  flex-shrink: 0;
}
.tab-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: 10px; font-size: 0.9rem;
  font-weight: 500; transition: all 0.2s; cursor: pointer; border: none; background: none;
  font-family: var(--font-body);
}
.tab-btn.active { background: var(--accent-soft); color: var(--accent-deep); }
.tab-btn:not(.active) { color: var(--ink-soft); }
.tab-btn:hover:not(.active) { background: var(--surface-soft); }
.note-count {
  display: inline-block; margin-left: 4px; padding: 1px 6px;
  background: var(--accent); color: white; border-radius: 10px;
  font-size: 0.7rem; vertical-align: super;
}
.close-btn {
  width: 32px; height: 32px; display: flex; align-items: center;
  justify-content: center; border-radius: 50%; color: var(--ink-faint);
  border: none; background: none; cursor: pointer;
  transition: all 0.2s;
}
.close-btn:hover { background: var(--surface-soft); color: var(--ink); }

.modal-body { overflow-y: auto; flex: 1; }

.detail-thumb { width: 100%; height: 240px; background: var(--surface-soft); position: relative; }
.thumb-fallback {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  color: var(--ink-faint);
}
.detail-body { padding: 20px; }

.detail-title {
  font-family: var(--font-heading);
  font-size: 1.5rem; font-weight: 700; color: var(--ink); letter-spacing: -0.01em;
  margin: 0 0 12px 0; line-height: 1.4; word-break: break-word;
}

.detail-meta { margin-bottom: 16px; }
.meta-row {
  display: flex; align-items: center; padding: 6px 0;
  border-bottom: 1px solid var(--line);
}
.meta-label { width: 80px; font-size: 0.8rem; color: var(--ink-faint); flex-shrink: 0; }
.meta-value { font-size: 0.9rem; color: var(--ink-soft); }

.status-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 2px 10px; border-radius: 6px;
  font-size: 0.8rem; font-weight: 600; cursor: pointer;
  transition: all 0.2s; border: none; font-family: var(--font-body);
}
.status-toggle:hover { opacity: 0.8; }
.status-toggle .toggle-hint {
  font-size: 0.65rem; font-weight: 400; opacity: 0;
  transition: opacity 0.2s; color: inherit;
}
.status-toggle:hover .toggle-hint { opacity: 0.6; }
.status-read { background: var(--success-soft); color: var(--success); }
.status-unread { background: var(--accent-soft); color: var(--accent-deep); border: 1px solid rgba(164, 94, 28, 0.22); }

.detail-section { margin-bottom: 20px; }
.section-title { font-size: 0.85rem; font-weight: 600; color: var(--ink-soft); margin-bottom: 6px; }
.tag {
  display: inline-block; padding: 4px 10px; background: var(--accent-soft);
  color: var(--accent-deep); border-radius: 8px; font-size: 0.8rem; font-weight: 500;
}

.detail-actions { display: flex; flex-direction: column; gap: 8px; }
.btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; padding: 11px; text-align: center;
  border-radius: 12px; font-size: 0.9rem; font-weight: 500;
  transition: all 0.2s; text-decoration: none; cursor: pointer; border: none;
  font-family: var(--font-body);
}
.btn:active { transform: scale(0.98); }
.btn-primary { background: var(--ink); color: white; }
.btn-primary:hover { background: var(--accent-deep); box-shadow: var(--shadow-lift); }
.btn-outline { background: var(--surface); color: var(--ink-soft); border: 1px solid var(--line); }
.btn-outline:hover { background: var(--surface-soft); border-color: var(--line-strong); }
.btn-danger { background: var(--surface); color: var(--danger); border: 1px solid var(--danger-soft); }
.btn-danger:hover { background: var(--danger-soft); }

/* 小号按钮 */
.btn-sm-primary {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; background: var(--ink); color: white; border: none;
  border-radius: 10px; font-size: 0.85rem; font-weight: 500; cursor: pointer;
  font-family: var(--font-body); transition: background 0.2s, transform 0.2s;
}
.btn-sm-primary:hover { background: var(--accent-deep); }
.btn-sm-primary:active { transform: scale(0.97); }
.btn-sm-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-sm-ghost {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; background: var(--surface-soft); color: var(--ink-soft); border: none;
  border-radius: 10px; font-size: 0.85rem; font-weight: 500; cursor: pointer;
  font-family: var(--font-body); transition: background 0.2s, transform 0.2s;
}
.btn-sm-ghost:hover { background: var(--line); }
.btn-sm-ghost:active { transform: scale(0.97); }

/* 笔记 */
.notes-empty {
  text-align: center; padding: 56px 0; color: var(--ink-faint);
  display: flex; flex-direction: column; align-items: center; gap: 12px;
}
.note-card {
  background: var(--surface-soft); border: 1px solid var(--line);
  border-radius: 14px; padding: 14px;
}
.note-action {
  width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 8px; border: none; background: none; color: var(--ink-faint);
  cursor: pointer; transition: all 0.2s;
}
.note-action:hover { background: var(--line); color: var(--ink); }
.note-action-danger:hover { background: var(--danger-soft); color: var(--danger); }
.note-content { font-size: 0.88rem; line-height: 1.6; color: var(--ink-soft); }
.note-content :deep(img) { max-width: 100%; border-radius: 8px; margin: 8px 0; }
.note-content :deep(p) { margin: 0 0 8px; }
.note-content :deep(ul), .note-content :deep(ol) { padding-left: 20px; }
.note-content :deep(h1) { font-size: 1.4rem; font-weight: 700; }
.note-content :deep(h2) { font-size: 1.2rem; font-weight: 700; }
.note-content :deep(h3) { font-size: 1.05rem; font-weight: 600; }
.note-content :deep(blockquote) {
  border-left: 3px solid var(--accent); padding-left: 12px; color: var(--ink-soft);
}
</style>

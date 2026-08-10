<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import {
  PhX, PhArrowUpRight, PhCheck, PhArchiveBox, PhTrashSimple, PhPencilSimple, PhPlus, PhArrowClockwise, PhBookOpen, PhCaretDown, PhPushPin, PhCopy
} from '@phosphor-icons/vue';
import NoteEditor from './NoteEditor.vue';
import { postDB, settingsDB, INTENT_LABEL } from '../db';
import { useSound } from '../composables/useSound';
import { useToast } from '../composables/useToast';
import { useUI } from '../composables/useUI';
import { platformLabel, formatFullDate, formatRelativeTime } from '../utils/format';

const props = defineProps({
  post: { type: Object, required: true },
  visible: { type: Boolean, default: false }
});
const emit = defineEmits(['close', 'updated']);

const ui = useUI();
const { success, error } = useToast();
const { playWhooshSound } = useSound();

const localPost = ref({});
const digestDraft = ref('');
const isEditing = ref(false);
const editTitle = ref('');
const editTags = ref([]);
const editPlatform = ref('other');
const editCustomPlatform = ref('');
const editIntent = ref('want-read');
const customTagInput = ref('');
const presetTags = ref([]);

const INTENT_OPTIONS = [
  { value: 'want-read', label: '想读', desc: '排队消化' },
  { value: 'reference', label: '参考', desc: '需要时翻阅' },
  { value: 'material', label: '素材', desc: '创作时取用' }
];

// 笔记状态
const localNotes = ref([]);
const isAddingNote = ref(false);
const newNoteContent = ref('');
const editNoteContent = ref('');

const statusLabel = {
  queued: '待读',
  reading: '在读',
  digested: '已消化',
  archived: '已归档'
};

const platformLabelText = computed(() => platformLabel(localPost.value.platform));

watch(() => props.post, (val) => {
  if (val && Object.keys(val).length) {
    localPost.value = { ...val };
    localNotes.value = (val.notes || []).map((n) => ({ pinned: false, ...n }));
  }
}, { immediate: true });

watch(() => props.visible, async (val) => {
  if (!val) return;
  isEditing.value = false;
  isAddingNote.value = false;
  editingNoteId.value = null;
  draftNoteId.value = null;
  clearTimeout(saveTimer);
  saveState.value = 'idle';
  digestDraft.value = localPost.value.digest || '';
  const settings = await settingsDB.get();
  presetTags.value = settings.presetTags || [];

  // 待读内容打开即进入"在读"
  if (localPost.value.status === 'queued') {
    await postDB.markReading(localPost.value.id);
    localPost.value.status = 'reading';
    localPost.value.lastReadAt = Date.now();
    localPost.value.readCount = (localPost.value.readCount || 0) + 1;
    notifyChanged();
  }
});

const notifyChanged = () => window.dispatchEvent(new CustomEvent('kb:data-changed'));

const markDigested = async () => {
  if (!localPost.value.id) return;
  const digest = digestDraft.value.trim();
  await postDB.markDigested(localPost.value.id, digest);
  localPost.value.status = 'digested';
  localPost.value.digest = digest;
  localPost.value.isRead = true;
  localPost.value.reviewDueAt = Date.now() + 7 * 86400000;
  localPost.value.reviewIntervalDays = 7;
  playWhooshSound();
  success('已消化，7 天后回来复习');
  notifyChanged();
};

const skipDigest = async () => {
  if (!confirm('跳过笔记直接标记为已消化？下次复习时会再次邀请你补充。')) return;
  await postDB.markDigested(localPost.value.id, '');
  localPost.value.status = 'digested';
  localPost.value.digest = '';
  playWhooshSound();
  success('已标记为已消化');
  notifyChanged();
};

const completeReview = async () => {
  if (!localPost.value.id) return;
  await postDB.completeReview(localPost.value.id);
  const post = await postDB.getById(localPost.value.id);
  localPost.value = post;
  playWhooshSound();
  success(`复习完成，下次 ${post.reviewIntervalDays} 天后`);
  notifyChanged();
};

const visitOriginal = async () => {
  if (localPost.value.id) {
    await postDB.recordVisit(localPost.value.id);
    localPost.value.lastReadAt = Date.now();
    localPost.value.readCount = (localPost.value.readCount || 0) + 1;
    if (localPost.value.status === 'queued') {
      localPost.value.status = 'reading';
    }
    notifyChanged();
  }
  window.open(localPost.value.url, '_blank', 'noopener');
};

const toggleArchive = async () => {
  if (localPost.value.status === 'archived') {
    await postDB.restore(localPost.value.id);
    localPost.value.status = localPost.value.isRead ? 'digested' : 'queued';
    success('已恢复');
  } else {
    await postDB.archive(localPost.value.id);
    localPost.value.status = 'archived';
    success('已归档');
  }
  notifyChanged();
};

const handleDelete = async () => {
  if (!confirm('确定删除这篇帖子吗？此操作不可恢复。')) return;
  await postDB.delete(localPost.value.id);
  success('已删除');
  notifyChanged();
  emit('close');
};

// 编辑
const startEditing = () => {
  editTitle.value = localPost.value.title || '';
  editTags.value = localPost.value.tags ? [...localPost.value.tags] : [];
  editIntent.value = localPost.value.intent || 'want-read';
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

const addEditCustomTag = () => {
  const tag = customTagInput.value.trim();
  if (!tag || editTags.value.includes(tag)) return;
  editTags.value.push(tag);
  customTagInput.value = '';
};

const saveEditing = async () => {
  let platform = editPlatform.value;
  if (platform === '__custom__') platform = editCustomPlatform.value.trim() || '其他';
  await postDB.update(localPost.value.id, {
    title: String(editTitle.value),
    tags: [...editTags.value],
    platform: String(platform),
    intent: editIntent.value
  });
  localPost.value.title = editTitle.value;
  localPost.value.tags = [...editTags.value];
  localPost.value.platform = platform;
  localPost.value.intent = editIntent.value;
  isEditing.value = false;
  success('已保存修改');
  notifyChanged();
};

// 笔记（iOS 备忘录风格：自动保存 / 置顶 / 时间排序 / 卡片列表）
const draftNoteId = ref(null);
const editingNoteId = ref(null);
const saveState = ref('idle');
let saveTimer = null;

const noteText = (html) => {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  return (div.innerText || div.textContent || '').trim();
};
const noteTitle = (html) => {
  const lines = noteText(html).split('\n').map((l) => l.trim()).filter(Boolean);
  return lines[0] || '无标题';
};
const notePreview = (html) => {
  const lines = noteText(html).split('\n').map((l) => l.trim()).filter(Boolean);
  const rest = lines.slice(1).join(' ');
  return rest.length > 60 ? rest.slice(0, 60) + '…' : rest;
};

const sortedNotes = computed(() => [...localNotes.value].sort((a, b) => {
  const pa = a.pinned ? 1 : 0;
  const pb = b.pinned ? 1 : 0;
  if (pa !== pb) return pb - pa;
  return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
}));

const markSaving = () => { saveState.value = 'saving'; };
const scheduleSync = (fn) => {
  markSaving();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    await fn();
    saveState.value = 'saved';
  }, 800);
};

const addNewNote = () => {
  isAddingNote.value = true;
  newNoteContent.value = '';
  draftNoteId.value = null;
  saveState.value = 'idle';
};

// 新建笔记：输入即创建并自动保存
watch(newNoteContent, (val) => {
  if (!isAddingNote.value || !val.trim()) return;
  scheduleSync(async () => {
    if (!draftNoteId.value) {
      draftNoteId.value = Date.now().toString();
      localNotes.value.push({
        id: draftNoteId.value,
        content: val,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        pinned: false
      });
    } else {
      const n = localNotes.value.find((x) => x.id === draftNoteId.value);
      if (n) {
        n.content = val;
        n.updatedAt = Date.now();
      }
    }
    await syncNotes();
  });
});

const flushPendingNote = async () => {
  if (saveTimer) {
    clearTimeout(saveTimer);
    if (draftNoteId.value && newNoteContent.value.trim()) {
      const n = localNotes.value.find((x) => x.id === draftNoteId.value);
      if (n) {
        n.content = newNoteContent.value;
        n.updatedAt = Date.now();
      } else {
        localNotes.value.push({
          id: draftNoteId.value,
          content: newNoteContent.value,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          pinned: false
        });
      }
      await syncNotes();
    }
  }
};

const cancelNewNote = async () => {
  clearTimeout(saveTimer);
  if (draftNoteId.value && !newNoteContent.value.trim()) {
    const idx = localNotes.value.findIndex((x) => x.id === draftNoteId.value);
    if (idx !== -1) {
      localNotes.value.splice(idx, 1);
      await syncNotes();
    }
  }
  isAddingNote.value = false;
  newNoteContent.value = '';
  draftNoteId.value = null;
  saveState.value = 'idle';
};

const editNote = (id) => {
  const n = localNotes.value.find((x) => x.id === id);
  if (!n) return;
  editingNoteId.value = id;
  editNoteContent.value = n.content;
  saveState.value = 'idle';
};

// 编辑笔记：自动保存
watch(editNoteContent, (val) => {
  if (!editingNoteId.value) return;
  scheduleSync(async () => {
    const n = localNotes.value.find((x) => x.id === editingNoteId.value);
    if (n) {
      n.content = val;
      n.updatedAt = Date.now();
    }
    await syncNotes();
  });
});

const cancelEditNote = () => {
  clearTimeout(saveTimer);
  editingNoteId.value = null;
  saveState.value = 'idle';
};

const togglePin = async (id) => {
  const n = localNotes.value.find((x) => x.id === id);
  if (!n) return;
  n.pinned = !n.pinned;
  await syncNotes();
};

const copyNote = async (id) => {
  const n = localNotes.value.find((x) => x.id === id);
  if (!n) return;
  try {
    await navigator.clipboard.writeText(noteText(n.content));
    success('笔记已复制');
  } catch {
    error('复制失败，请重试');
  }
};

const deleteNote = async (id) => {
  if (!confirm('确定删除这条笔记吗？')) return;
  const idx = localNotes.value.findIndex((x) => x.id === id);
  if (idx !== -1) {
    localNotes.value.splice(idx, 1);
    await syncNotes();
  }
};

const syncNotes = async () => {
  await postDB.update(localPost.value.id, { notes: localNotes.value });
  notifyChanged();
};

/* digestDraft 自动保存 */
const digestSaveTimer = ref(null);
const saveDigestDraft = async () => {
  if (!localPost.value.id) return;
  localPost.value.digest = digestDraft.value;
  await postDB.update(localPost.value.id, { digest: digestDraft.value });
};
const scheduleDigestSave = () => {
  clearTimeout(digestSaveTimer.value);
  digestSaveTimer.value = setTimeout(async () => {
    await saveDigestDraft();
  }, 800);
};
watch(digestDraft, (val) => {
  if (val === undefined || val === null) return;
  scheduleDigestSave();
});

/* 弹窗关闭前强制保存未完成的笔记 */
const flushPendingNoteEdit = async () => {
  if (saveTimer) {
    clearTimeout(saveTimer);
    if (editingNoteId.value && editNoteContent.value.trim()) {
      const n = localNotes.value.find((x) => x.id === editingNoteId.value);
      if (n) {
        n.content = editNoteContent.value;
        n.updatedAt = Date.now();
        await syncNotes();
      }
    }
  }
};

/* 关闭前强制保存 digestDraft */
const flushDigestDraft = async () => {
  clearTimeout(digestSaveTimer.value);
  if (digestDraft.value.trim()) {
    await saveDigestDraft();
  }
};

onBeforeUnmount(async () => {
  await flushPendingNote();
  await flushPendingNoteEdit();
  await flushDigestDraft();
});
</script>

<template>
  <Transition name="modal">
    <div v-if="visible" class="modal-mask" @click.self="emit('close')">
      <div class="modal-card detail-modal" role="dialog" aria-modal="true" aria-label="帖子详情">
        <div class="modal-head">
          <div class="detail-head-left">
            <span class="chip" :class="{
              'chip-status-queued': localPost.status === 'queued',
              'chip-status-reading': localPost.status === 'reading',
              'chip-status-digested': localPost.status === 'digested',
              'chip-status-archived': localPost.status === 'archived'
            }">{{ statusLabel[localPost.status] || '待读' }}</span>
            <span class="chip chip-intent-want-read" :class="{
              'chip-intent-reference': localPost.intent === 'reference',
              'chip-intent-material': localPost.intent === 'material'
            }">{{ INTENT_LABEL[localPost.intent] || '想读' }}</span>
          </div>
          <button class="modal-x" aria-label="关闭" @click="emit('close')">
            <PhX :size="18" weight="bold" />
          </button>
        </div>

        <div class="modal-body detail-body">
          <template v-if="!isEditing">
            <div v-if="localPost.thumbnail" class="detail-thumb">
              <img :src="localPost.thumbnail" :alt="localPost.title" />
            </div>

            <h2 class="detail-title">{{ localPost.title || '未命名' }}</h2>

            <div class="detail-meta">
              <div class="meta-row"><span class="meta-label">平台</span><span class="meta-value">{{ platformLabelText }}</span></div>
              <div class="meta-row"><span class="meta-label">作者</span><span class="meta-value">{{ localPost.author || '未知' }}</span></div>
              <div class="meta-row"><span class="meta-label">收藏时间</span><span class="meta-value">{{ formatFullDate(localPost.createdAt) }}</span></div>
              <div class="meta-row" v-if="localPost.reviewIntervalDays"><span class="meta-label">复习节奏</span><span class="meta-value">每 {{ localPost.reviewIntervalDays }} 天</span></div>
              <div class="meta-row"><span class="meta-label">阅读次数</span><span class="meta-value">{{ localPost.readCount || 0 }} 次</span></div>
            </div>

            <!-- 消化区 -->
            <section class="digest-section">
              <h3 class="detail-section-title">这条对我有什么用？</h3>
              <div v-if="localPost.status === 'digested'">
                <p class="digest-view">{{ localPost.digest || '（未留下笔记）' }}</p>
                <div class="digest-actions">
                  <button class="btn btn-primary btn-sm" @click="completeReview">
                    <PhArrowClockwise :size="14" weight="bold" />
                    完成复习 · 下次 {{ localPost.reviewIntervalDays }} 天后
                  </button>
                </div>
              </div>
              <div v-else-if="localPost.status !== 'archived'">
                <textarea
                  v-model="digestDraft"
                  class="textarea"
                  placeholder="读完后用一句话写下它对你的价值，比如：做个人知识库时值得参考的信息架构。"
                  aria-label="消化笔记"
                ></textarea>
                <div class="digest-actions">
                  <button class="btn btn-ghost btn-sm" @click="skipDigest">跳过</button>
                  <button class="btn btn-primary btn-sm" @click="markDigested">
                    <PhCheck :size="15" weight="bold" />
                    标记消化
                  </button>
                </div>
              </div>
            </section>

            <!-- 操作 -->
            <div class="detail-actions">
              <a
                v-if="localPost.url"
                :href="localPost.url"
                target="_blank"
                rel="noopener"
                class="btn btn-primary detail-action-main"
                @click="visitOriginal"
              >
                访问原链接
                <span class="btn-icon-ring"><PhArrowUpRight :size="13" weight="bold" /></span>
              </a>
              <div class="detail-actions-row">
                <button class="btn btn-ghost btn-sm" @click="toggleArchive">
                  <PhArchiveBox :size="15" weight="regular" />
                  {{ localPost.status === 'archived' ? '恢复' : '归档' }}
                </button>
                <button class="btn btn-ghost btn-sm" @click="startEditing">
                  <PhPencilSimple :size="15" weight="regular" />
                  编辑
                </button>
                <button class="btn btn-danger btn-sm" @click="handleDelete">
                  <PhTrashSimple :size="15" weight="regular" />
                  删除
                </button>
              </div>
            </div>

            <!-- 笔记（iOS 备忘录风格） -->
            <section class="notes-section">
              <div class="notes-head">
                <h3 class="detail-section-title">笔记 ({{ localNotes.length }})</h3>
                <button v-if="!isAddingNote && editingNoteId === null" class="btn btn-ghost btn-sm" @click="addNewNote">
                  <PhPlus :size="14" weight="bold" />
                  写笔记
                </button>
              </div>

              <div v-if="isAddingNote" class="note-editor-block">
                <NoteEditor v-model="newNoteContent" placeholder="写你的笔记..." />
                <div class="note-editor-actions">
                  <span class="note-save-state">{{ saveState === 'saving' ? '正在编辑…' : '已保存' }}</span>
                  <button class="btn btn-ghost btn-sm" @click="cancelNewNote">完成</button>
                </div>
              </div>

              <div v-if="localNotes.length === 0 && !isAddingNote" class="notes-empty">
                <PhBookOpen :size="26" weight="thin" />
                <p>轻点下方按钮，写下这条内容对你的价值</p>
                <button class="btn btn-primary btn-sm" @click="addNewNote">
                  <PhPlus :size="14" weight="bold" />
                  新建笔记
                </button>
              </div>

              <div v-else-if="localNotes.length" class="notes-list">
                <div v-for="note in sortedNotes" :key="note.id" class="note-card" :class="{ 'is-pinned': note.pinned }">
                  <div v-if="editingNoteId !== note.id" class="note-summary" @click="editNote(note.id)">
                    <div class="note-summary-main">
                      <div class="note-summary-title">
                        <PhPushPin v-if="note.pinned" :size="12" weight="fill" class="note-pin-icon" />
                        {{ noteTitle(note.content) }}
                      </div>
                      <div v-if="notePreview(note.content)" class="note-summary-preview">{{ notePreview(note.content) }}</div>
                    </div>
                    <div class="note-summary-side">
                      <span class="note-date">{{ formatRelativeTime(note.updatedAt || note.createdAt) }}</span>
                      <div class="note-actions" @click.stop>
                        <button class="note-action" :class="{ active: note.pinned }" aria-label="置顶笔记" @click="togglePin(note.id)">
                          <PhPushPin :size="13" :weight="note.pinned ? 'fill' : 'regular'" />
                        </button>
                        <button class="note-action" aria-label="复制笔记" @click="copyNote(note.id)">
                          <PhCopy :size="13" weight="regular" />
                        </button>
                        <button class="note-action" aria-label="编辑笔记" @click="editNote(note.id)">
                          <PhPencilSimple :size="13" weight="regular" />
                        </button>
                        <button class="note-action note-action-danger" aria-label="删除笔记" @click="deleteNote(note.id)">
                          <PhTrashSimple :size="13" weight="regular" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div v-else class="note-editor-block">
                    <NoteEditor v-model="editNoteContent" placeholder="编辑笔记..." />
                    <div class="note-editor-actions">
                      <span class="note-save-state">{{ saveState === 'saving' ? '正在编辑…' : '已保存' }}</span>
                      <button class="btn btn-ghost btn-sm" @click="cancelEditNote">完成</button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </template>

          <!-- 编辑模式 -->
          <template v-else>
            <h3 class="detail-section-title">编辑帖子</h3>
            <div class="edit-form">
              <div class="field">
                <span class="label">使用用途</span>
                <div class="edit-intent-group" role="radiogroup" aria-label="使用用途">
                  <button
                    v-for="opt in INTENT_OPTIONS"
                    :key="opt.value"
                    type="button"
                    class="edit-intent-option"
                    :class="{ active: editIntent === opt.value }"
                    @click="editIntent = opt.value"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>
              <div class="field">
                <label class="label" for="edit-title">标题</label>
                <input id="edit-title" v-model="editTitle" class="input" />
              </div>
              <div class="field">
                <label class="label" for="edit-platform">平台</label>
                <div class="select-wrap">
                  <select id="edit-platform" v-model="editPlatform" class="select">
                    <option value="xiaohongshu">小红书</option>
                    <option value="youtube">YouTube</option>
                    <option value="x">X</option>
                    <option value="other">其他</option>
                    <option value="__custom__">自定义...</option>
                  </select>
                  <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
                </div>
                <input v-if="editPlatform === '__custom__'" v-model="editCustomPlatform" type="text" placeholder="平台名称" class="input" style="margin-top: 8px" />
              </div>
              <div class="field">
                <span class="label">标签</span>
                <div class="tag-checkboxes">
                  <label v-for="tag in presetTags" :key="tag" class="tag-cb">
                    <input type="checkbox" :value="tag" v-model="editTags" class="cb-input" />
                    <span>{{ tag }}</span>
                  </label>
                </div>
                <div class="tag-add-row">
                  <input v-model="customTagInput" type="text" placeholder="自定义标签..." class="input" @keyup.enter.prevent="addEditCustomTag" />
                  <button type="button" class="btn btn-ghost btn-sm" @click="addEditCustomTag">添加</button>
                </div>
                <div v-if="editTags.length" class="tag-pills">
                  <span v-for="tag in editTags" :key="tag" class="tag">{{ tag }}</span>
                </div>
              </div>
              <div class="edit-actions">
                <button class="btn btn-ghost" @click="isEditing = false">取消</button>
                <button class="btn btn-primary" @click="saveEditing">保存</button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.detail-modal { max-width: 640px; }
.detail-head-left { display: flex; gap: 8px; }
.detail-body { padding: 0 24px 28px; }

.edit-intent-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.edit-intent-option {
  padding: 10px 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.edit-intent-option:hover { border-color: var(--line-strong); }
.edit-intent-option:active { transform: scale(0.98); }
.edit-intent-option.active {
  border-color: var(--btn);
  background: var(--btn);
  color: var(--btn-contrast);
}

.detail-thumb {
  width: 100%;
  height: 220px;
  border-radius: var(--radius-card);
  overflow: hidden;
  margin-top: 20px;
  background: var(--surface-soft);
}
.detail-thumb img { width: 100%; height: 100%; object-fit: cover; }

.detail-title {
  margin: 22px 0 14px;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.35;
  word-break: break-word;
}

.detail-meta { margin-bottom: 22px; }
.meta-row {
  display: flex;
  align-items: center;
  padding: 7px 0;
}
.detail-meta { border-bottom: 1px solid var(--line); padding-bottom: 8px; }
.meta-label { width: 84px; font-size: 12.5px; color: var(--ink-faint); flex-shrink: 0; }
.meta-value { font-size: 13.5px; color: var(--ink-soft); }

.digest-section {
  padding: 18px;
  border-radius: var(--radius-card);
  background: var(--surface-soft);
  border: 1px solid var(--line);
  margin-bottom: 18px;
}
.detail-section-title { font-size: 14.5px; font-weight: 700; margin: 0 0 12px; }
.digest-view {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--accent-deep);
  line-height: 1.7;
  background: var(--accent-soft);
  border-radius: 12px;
  padding: 12px 14px;
}
.digest-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }

.detail-actions { display: flex; flex-direction: column; gap: 10px; margin-bottom: 26px; }
.detail-action-main { align-self: flex-start; justify-content: center; }
.detail-actions-row { display: flex; gap: 10px; }

.notes-section { border-top: 1px solid var(--line); padding-top: 20px; }
.notes-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.notes-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--ink-faint);
  font-size: 13.5px;
  padding: 44px 0;
}
.notes-list { display: flex; flex-direction: column; gap: 12px; }
.note-card {
  background: var(--surface-soft);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 14px;
  transition: border-color var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-base) var(--ease-out-expo);
}
.note-card.is-pinned {
  border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
}
.note-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
}
.note-summary-main { flex: 1; min-width: 0; }
.note-summary-title {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.note-pin-icon { color: var(--accent); flex: none; }
.note-summary-preview {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--ink-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.note-summary-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex: none;
}
.note-date { font-size: 12px; color: var(--ink-faint); }
.note-actions { display: flex; gap: 4px; }
.note-action {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--ink-faint);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.note-action:hover { background: var(--line); color: var(--ink); }
.note-action-danger:hover { background: var(--danger-soft); color: var(--danger); }
.note-action.active { color: var(--accent); }
.note-content { font-size: 13.5px; line-height: 1.7; color: var(--ink-soft); }
.note-content :deep(img) { max-width: 100%; border-radius: 8px; margin: 8px 0; }
.note-content :deep(p) { margin: 0 0 8px; }
.note-content :deep(ul), .note-content :deep(ol) { padding-left: 20px; }
.note-content :deep(h1) { font-size: 1.3rem; font-weight: 700; }
.note-content :deep(h2) { font-size: 1.15rem; font-weight: 700; }
.note-content :deep(h3) { font-size: 1.05rem; font-weight: 600; }
.note-content :deep(blockquote) { border-left: 3px solid var(--accent); padding-left: 12px; color: var(--ink-soft); }

.note-editor-block { margin-bottom: 14px; }
.note-editor-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}
.note-save-state { font-size: 12px; color: var(--ink-faint); }

.edit-form { display: flex; flex-direction: column; gap: 16px; }
.tag-checkboxes { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-cb {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  font-size: 13px;
  cursor: pointer;
}
.cb-input { width: 15px; height: 15px; accent-color: var(--accent); }
.tag-add-row { display: flex; gap: 10px; }
.tag-add-row .input { flex: 1; }
.tag-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.edit-actions { display: flex; justify-content: flex-end; gap: 10px; }

@media (max-width: 640px) {
  .detail-body { padding: 0 16px 24px; }
  .detail-thumb { height: 180px; }
  .detail-actions-row { flex-wrap: wrap; }
}
</style>

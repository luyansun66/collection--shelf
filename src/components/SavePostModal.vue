<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { PhX, PhMagicWand, PhBookmarkSimple, PhWarning, PhCaretDown, PhUploadSimple } from '@phosphor-icons/vue';
import { postDB, settingsDB, POST_INTENT } from '../db';
import { useToast } from '../composables/useToast';
import { useUI } from '../composables/useUI';
import { domainOf } from '../utils/format';

const emit = defineEmits(['close', 'saved']);
const ui = useUI();
const { success, error } = useToast();

const form = reactive({
  url: '',
  title: '',
  author: '',
  thumbnail: '',
  tags: [],
  platform: 'other',
  customPlatform: '',
  intent: POST_INTENT.WANT_READ
});
const presetTags = ref([]);
const customTagInput = ref('');
const duplicate = ref(null);
const isSubmitting = ref(false);
const thumbFileInput = ref(null);
const isUploadedThumb = computed(() => form.thumbnail.startsWith('data:image/'));

const INTENT_OPTIONS = [
  { value: POST_INTENT.WANT_READ, label: '想读', desc: '排队消化' },
  { value: POST_INTENT.REFERENCE, label: '参考', desc: '需要时翻阅' },
  { value: POST_INTENT.MATERIAL, label: '素材', desc: '创作时取用' }
];

watch(() => form.url, (val) => {
  if (val && /^https?:\/\//i.test(val)) {
    checkDuplicate(val);
  } else {
    duplicate.value = null;
  }
});

const checkDuplicate = async (url) => {
  duplicate.value = await postDB.findByUrl(url);
};

const autoFill = async () => {
  let url = form.url.trim();
  if (!url) { error('请先粘贴链接'); return; }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  form.url = url;
  duplicate.value = await postDB.findByUrl(url);

  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    // 作者信息不在 URL 中，无法在纯前端可靠抓取：留空由用户手动填写
    if (host.includes('xiaohongshu')) { form.platform = 'xiaohongshu'; }
    else if (host.includes('youtube.com') || host.includes('youtu.be')) { form.platform = 'youtube'; }
    else if (host.includes('x.com') || host.includes('twitter.com')) { form.platform = 'x'; }
    else { form.platform = 'other'; }

    if (!form.title.trim()) {
      const segments = u.pathname.split('/').filter(Boolean);
      const last = decodeURIComponent(segments[segments.length - 1] || '').replace(/[-_]+/g, ' ');
      form.title = last || host;
    }
    success('已根据链接自动填充');
  } catch {
    error('链接格式不正确，请检查后重试');
  }
};

const addCustomTag = () => {
  const tag = customTagInput.value.trim();
  if (!tag || form.tags.includes(tag)) return;
  form.tags.push(tag);
  customTagInput.value = '';
};

const removeTag = (tag) => {
  const i = form.tags.indexOf(tag);
  if (i !== -1) form.tags.splice(i, 1);
};

const onThumbFile = (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    error('请选择图片文件（JPG / PNG / WebP 等）');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    error('图片不能超过 5MB');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    form.thumbnail = String(reader.result);
    success('已使用本地图片');
  };
  reader.onerror = () => error('图片读取失败，请重试');
  reader.readAsDataURL(file);
};

const clearThumb = () => {
  form.thumbnail = '';
};

const submit = async () => {
  isSubmitting.value = true;
  try {
    let platform = form.platform;
    if (platform === '__custom__') platform = form.customPlatform.trim() || '其他';
    await postDB.add({
      url: String(form.url),
      title: String(form.title),
      author: String(form.author || ''),
      thumbnail: String(form.thumbnail || ''),
      tags: form.tags.map(String),
      platform: String(platform),
      intent: form.intent
    });
    success('已加入待读队列');
    emit('saved');
  } catch (e) {
    console.error('保存失败:', e);
    error('保存失败：' + (e.message || '未知错误'));
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(async () => {
  const s = await settingsDB.get();
  presetTags.value = s.presetTags || [];
});
</script>

<template>
  <Transition name="modal">
    <div class="modal-mask" @click.self="emit('close')">
      <div class="modal-card save-modal" role="dialog" aria-modal="true" aria-label="添加帖子">
        <div class="modal-head">
          <h2 class="modal-title">添加帖子</h2>
          <button class="modal-x" aria-label="关闭" @click="emit('close')">
            <PhX :size="18" weight="bold" />
          </button>
        </div>

        <form class="modal-body save-form" @submit.prevent="submit">
          <!-- 用途选择 -->
          <div class="field">
            <span class="label">这条内容，你想怎么用？</span>
            <div class="intent-group" role="radiogroup" aria-label="使用用途">
              <button
                v-for="opt in INTENT_OPTIONS"
                :key="opt.value"
                type="button"
                class="intent-option"
                :class="{ active: form.intent === opt.value }"
                @click="form.intent = opt.value"
              >
                <span class="intent-label">{{ opt.label }}</span>
                <span class="intent-desc">{{ opt.desc }}</span>
              </button>
            </div>
          </div>

          <!-- URL -->
          <div class="field">
            <label class="label" for="save-url">链接 *</label>
            <div class="url-group">
              <input
                id="save-url"
                v-model="form.url"
                type="url"
                required
                placeholder="粘贴小红书、YouTube、X 等平台的帖子链接"
                class="input"
              />
              <button type="button" class="url-fill-btn" @click="autoFill">
                <PhMagicWand :size="15" weight="regular" />
                自动填充
              </button>
            </div>
            <div v-if="duplicate" class="duplicate-hint">
              <PhWarning :size="14" weight="fill" />
              <span>已经收藏过了，<button type="button" class="duplicate-link" @click="ui.openDetail(duplicate); emit('close')">打开原条目</button></span>
            </div>
          </div>

          <!-- 标题 -->
          <div class="field">
            <label class="label" for="save-title">标题 *</label>
            <input id="save-title" v-model="form.title" type="text" required placeholder="帖子标题" class="input" />
          </div>

          <div class="form-grid">
            <div class="field">
              <label class="label" for="save-author">作者</label>
              <input id="save-author" v-model="form.author" type="text" placeholder="作者名称" class="input" />
            </div>
            <div class="field">
              <label class="label" for="save-platform">平台</label>
              <div class="select-wrap">
                <select id="save-platform" v-model="form.platform" class="select">
                  <option value="xiaohongshu">小红书</option>
                  <option value="youtube">YouTube</option>
                  <option value="x">X</option>
                  <option value="other">其他</option>
                  <option value="__custom__">自定义...</option>
                </select>
                <span class="select-caret"><PhCaretDown :size="14" weight="bold" /></span>
              </div>
            </div>
          </div>
          <div v-if="form.platform === '__custom__'" class="field">
            <input v-model="form.customPlatform" type="text" placeholder="输入平台名称（如 Bilibili、知乎等）" class="input" />
          </div>

          <!-- 缩略图 -->
          <div class="field">
            <span class="label">缩略图（可选，≤5MB）</span>
            <div v-if="!isUploadedThumb" class="thumb-row">
              <input id="save-thumb" v-model="form.thumbnail" type="url" placeholder="图片链接（可选）" class="input" />
              <button type="button" class="btn btn-ghost btn-sm" @click="thumbFileInput.click()">
                <PhUploadSimple :size="14" weight="regular" />
                上传图片
              </button>
            </div>
            <p v-else class="thumb-uploaded">已使用本地上传的图片，可点右上角 × 移除后改用链接</p>
            <input ref="thumbFileInput" type="file" accept="image/*" class="visually-hidden" @change="onThumbFile" />
            <div v-if="form.thumbnail" class="thumb-preview-wrap">
              <img :src="form.thumbnail" alt="缩略图预览" class="thumb-preview" />
              <button type="button" class="thumb-remove" aria-label="移除缩略图" @click="clearThumb">
                <PhX :size="14" weight="bold" />
              </button>
            </div>
          </div>

          <!-- 标签 -->
          <div class="field">
            <span class="label">标签</span>
            <div class="tag-checkboxes">
              <label v-for="tag in presetTags" :key="tag" class="tag-cb">
                <input type="checkbox" :value="tag" v-model="form.tags" class="cb-input" />
                <span>{{ tag }}</span>
              </label>
            </div>
            <div class="tag-add-row">
              <input
                v-model="customTagInput"
                type="text"
                placeholder="自定义标签..."
                class="input"
                @keyup.enter.prevent="addCustomTag"
              />
              <button type="button" class="btn btn-ghost btn-sm" @click="addCustomTag">添加</button>
            </div>
            <div v-if="form.tags.length" class="tag-pills">
              <span v-for="tag in form.tags" :key="tag" class="tag">
                {{ tag }}
                <button type="button" class="pill-x" aria-label="移除标签" @click="removeTag(tag)">×</button>
              </span>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-ghost" @click="emit('close')">取消</button>
            <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
              <PhBookmarkSimple :size="16" weight="bold" />
              {{ isSubmitting ? '保存中...' : '加入队列' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.save-modal { max-width: 560px; }
.save-form { display: flex; flex-direction: column; gap: 18px; }

.intent-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.intent-option {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
  padding: 14px 10px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), transform var(--duration-fast) var(--ease-out-expo);
}
.intent-option:hover { border-color: var(--line-strong); }
.intent-option:active { transform: scale(0.98); }
.intent-option.active {
  border-color: var(--btn);
  background: var(--btn);
}
.intent-label { font-size: 14px; font-weight: 700; color: var(--ink); }
.intent-option.active .intent-label { color: var(--btn-contrast); }
.intent-desc { font-size: 11.5px; color: var(--ink-faint); }
.intent-option.active .intent-desc { color: color-mix(in srgb, var(--btn-contrast) 72%, transparent); }

.url-group {
  display: flex;
  align-items: stretch;
  border: 1px solid var(--line);
  border-radius: var(--radius-input);
  background: var(--surface);
  overflow: hidden;
  transition: border-color var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-fast) var(--ease-out-expo);
}
.url-group:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}
.url-group .input {
  border: none;
  box-shadow: none;
  border-radius: 0;
}
.url-group .input:focus { box-shadow: none; }
.url-fill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  border: none;
  border-left: 1px solid var(--line);
  background: var(--surface-soft);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.url-fill-btn:hover { background: var(--accent-soft); color: var(--accent-deep); }
.duplicate-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--accent-deep);
  margin-top: 4px;
}
.duplicate-link {
  background: none;
  border: none;
  padding: 0;
  color: var(--accent-deep);
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.thumb-row { display: flex; gap: 8px; }
.thumb-row .input { flex: 1; }
.visually-hidden { display: none; }
.thumb-uploaded { font-size: 12.5px; color: var(--ink-faint); }
.thumb-preview-wrap { position: relative; width: fit-content; margin-top: 8px; }
.thumb-remove {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--ink);
  color: var(--bg);
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-out-expo), opacity var(--duration-fast) var(--ease-out-expo);
}
.thumb-remove:hover { transform: scale(1.08); opacity: 0.85; }
.thumb-preview {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 14px;
  border: 1px solid var(--line);
  margin-top: 4px;
}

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
  transition: border-color var(--duration-fast) var(--ease-out-expo);
}
.tag-cb:hover { border-color: var(--line-strong); }
.cb-input { width: 15px; height: 15px; accent-color: var(--accent); }
.tag-add-row { display: flex; gap: 10px; }
.tag-add-row .input { flex: 1; }
.tag-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill-x {
  background: none;
  border: none;
  padding: 0 0 0 4px;
  font-size: 14px;
  color: var(--ink-faint);
  cursor: pointer;
  line-height: 1;
}
.pill-x:hover { color: var(--ink); }

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 6px;
}

@media (max-width: 520px) {
  .intent-group { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
  .url-group { flex-direction: column; }
  .url-fill-btn {
    border-left: none;
    border-top: 1px solid var(--line);
    padding: 11px 16px;
    justify-content: center;
  }
}
</style>

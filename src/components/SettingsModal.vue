<script setup>
import { ref, onMounted } from 'vue';
import { PhX, PhDownloadSimple, PhUploadSimple, PhTrashSimple, PhPlus, PhTag } from '@phosphor-icons/vue';
import { postDB, settingsDB, db } from '../db';
import { useStats } from '../composables/useStats';
import { useToast } from '../composables/useToast';
import { useTheme } from '../composables/useTheme';

const emit = defineEmits(['close']);
const { calculateStats } = useStats();
const { success, error } = useToast();
const { theme, setTheme } = useTheme();

const THEME_OPTIONS = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' }
];

const st = ref({ total: 0, queued: 0, digested: 0, archived: 0, weeklyDigested: 0, monthlyNotes: 0, consecutiveDays: 0, readRate: 0 });
const presetTags = ref([]);
const newPreset = ref('');
const fileInput = ref(null);

const load = async () => {
  st.value = await calculateStats();
  const s = await settingsDB.get();
  presetTags.value = s.presetTags || [];
};

onMounted(load);

const addPreset = async () => {
  const tag = newPreset.value.trim();
  if (!tag || presetTags.value.includes(tag)) return;
  presetTags.value.push(tag);
  await settingsDB.update({ presetTags: presetTags.value });
  newPreset.value = '';
  success('已添加预设标签');
};

const removePreset = async (tag) => {
  if (!confirm(`删除预设标签「${tag}」？`)) return;
  presetTags.value = presetTags.value.filter((t) => t !== tag);
  await settingsDB.update({ presetTags: presetTags.value });
};

const exportData = async () => {
  try {
    const posts = await postDB.getAll();
    const settings = await db.settings.get('main');
    const statsData = await db.stats.get('main');
    const data = {
      version: '2.0',
      exportDate: new Date().toISOString(),
      posts,
      settings,
      stats: statsData
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `knowledge-flow-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    success('已导出备份');
  } catch {
    error('导出失败，请重试');
  }
};

const importData = async (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data.posts) { error('备份文件无效'); return; }
    if (!confirm('导入会覆盖当前所有数据，确定继续？')) return;
    await db.posts.clear();
    await db.settings.clear();
    await db.stats.clear();
    if (data.posts.length) await db.posts.bulkAdd(data.posts);
    if (data.settings) await db.settings.put(data.settings);
    if (data.stats) await db.stats.put(data.stats);
    success('导入成功');
    await load();
    window.dispatchEvent(new CustomEvent('kb:data-changed'));
  } catch {
    error('导入失败，请检查文件格式');
  } finally {
    ev.target.value = '';
  }
};

const clearAll = async () => {
  if (!confirm('清空所有数据？此操作不可恢复！')) return;
  if (!confirm('确定要清空吗？')) return;
  await db.posts.clear();
  await db.settings.clear();
  await db.stats.clear();
  success('数据已清空');
  await load();
  window.dispatchEvent(new CustomEvent('kb:data-changed'));
};
</script>

<template>
  <Transition name="modal">
    <div class="modal-mask" @click.self="emit('close')">
      <div class="modal-card settings-modal" role="dialog" aria-modal="true" aria-label="设置">
        <div class="modal-head">
          <h2 class="modal-title">统计与设置</h2>
          <button class="modal-x" aria-label="关闭" @click="emit('close')">
            <PhX :size="18" weight="bold" />
          </button>
        </div>

        <div class="modal-body">
          <!-- 统计 -->
          <section class="settings-section">
            <h3 class="settings-section-title">阅读统计</h3>
            <div class="stat-grid">
              <div class="stat-cell"><span class="stat-num">{{ st.total }}</span><span class="stat-label">总数</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.queued }}</span><span class="stat-label">待读</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.digested }}</span><span class="stat-label">已消化</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.weeklyDigested }}</span><span class="stat-label">本周消化</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.consecutiveDays }}</span><span class="stat-label">连续天数</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.readRate }}%</span><span class="stat-label">消化率</span></div>
            </div>
          </section>

          <!-- 外观 -->
          <section class="settings-section">
            <h3 class="settings-section-title">外观</h3>
            <div class="theme-group" role="radiogroup" aria-label="主题模式">
              <button
                v-for="opt in THEME_OPTIONS"
                :key="opt.value"
                type="button"
                class="theme-option"
                :class="{ active: theme === opt.value }"
                @click="setTheme(opt.value)"
              >
                {{ opt.label }}
              </button>
            </div>
          </section>

          <!-- 预设标签 -->
          <section class="settings-section">
            <div class="settings-section-head">
              <h3 class="settings-section-title">预设标签</h3>
              <PhTag :size="15" weight="regular" class="section-icon" />
            </div>
            <div class="preset-tags">
              <span v-for="tag in presetTags" :key="tag" class="preset-tag">
                {{ tag }}
                <button class="preset-tag-x" aria-label="删除预设标签" @click="removePreset(tag)">×</button>
              </span>
            </div>
            <div class="preset-add-row">
              <input
                v-model="newPreset"
                type="text"
                placeholder="新标签名称..."
                class="input"
                @keyup.enter.prevent="addPreset"
              />
              <button class="btn btn-ghost btn-sm" @click="addPreset">
                <PhPlus :size="14" weight="bold" />
                添加
              </button>
            </div>
          </section>

          <!-- 数据管理 -->
          <section class="settings-section">
            <h3 class="settings-section-title">数据管理</h3>
            <div class="data-actions">
              <button class="btn btn-ghost" @click="exportData">
                <PhDownloadSimple :size="15" weight="regular" />
                导出备份 (JSON)
              </button>
              <input ref="fileInput" type="file" accept=".json" class="hidden-input" @change="importData" />
              <button class="btn btn-ghost" @click="fileInput.click()">
                <PhUploadSimple :size="15" weight="regular" />
                导入备份
              </button>
              <button class="btn btn-danger" @click="clearAll">
                <PhTrashSimple :size="15" weight="regular" />
                清空所有数据
              </button>
            </div>
            <p class="settings-hint">数据只保存在本机浏览器。建议定期导出备份。</p>
          </section>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.settings-modal { max-width: 560px; }
.settings-section { margin-bottom: 28px; }
.settings-section-title { font-size: 14.5px; font-weight: 700; margin: 0 0 14px; }
.settings-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.section-icon { color: var(--ink-faint); }

.theme-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.theme-option {
  padding: 10px 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.theme-option:hover { border-color: var(--line-strong); }
.theme-option:active { transform: scale(0.98); }
.theme-option.active {
  border-color: var(--btn);
  background: var(--btn);
  color: var(--btn-contrast);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.stat-cell {
  text-align: center;
  padding: 16px 10px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-soft);
}
.stat-num {
  display: block;
  font-family: var(--font-heading);
  font-size: 26px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.stat-label { font-size: 12px; color: var(--ink-faint); }

.preset-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.preset-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px 6px 14px;
  background: var(--accent-soft);
  color: var(--accent-deep);
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
}
.preset-tag-x {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--radius-pill);
  background: rgba(0, 0, 0, 0.06);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
  line-height: 1;
}
.preset-tag-x:hover { background: rgba(0, 0, 0, 0.12); }
.preset-add-row { display: flex; gap: 10px; }
.preset-add-row .input { flex: 1; }

.data-actions { display: flex; flex-direction: column; gap: 10px; }
.hidden-input { display: none; }
.settings-hint {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: var(--ink-faint);
}
</style>

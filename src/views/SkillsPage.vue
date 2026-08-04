<template>
  <div class="skills-page" style="font-family: var(--font-body);">
    <!-- Navbar -->
    <nav class="skills-navbar">
      <div class="nav-inner">
        <div style="display:flex;align-items:center;gap:16px;">
          <router-link to="/" class="back-link" title="Back to Home">←</router-link>
          <router-link to="/" class="logo-link">
            <span class="logo-asterisk">✳︎</span>
            <span class="logo-text">Knowledge Base®</span>
          </router-link>
        </div>
        <div class="desk-links">
          <router-link :to="{ path: '/', query: { action: 'addpost' } }" class="nav-btn">Add Post</router-link>
          <router-link to="/skills" class="nav-btn nav-active">Skills</router-link>
          <router-link :to="{ path: '/', query: { action: 'settings' } }" class="nav-btn">Settings</router-link>
        </div>
        <button class="hamburger" @click="menuOpen = !menuOpen" aria-label="Menu">
          <span class="h-bar" :class="{ 'h1-open': menuOpen }"></span>
          <span class="h-bar" :class="{ 'h2-open': menuOpen }"></span>
          <span class="h-bar" :class="{ 'h3-open': menuOpen }"></span>
        </button>
      </div>
    </nav>

    <div class="mob-overlay" :class="{ 'mob-show': menuOpen }" @click.self="menuOpen = false">
      <div class="mob-links">
        <router-link :to="{ path: '/', query: { action: 'addpost' } }" class="mob-link" @click="menuOpen = false">Add Post</router-link>
        <router-link to="/skills" class="mob-link" @click="menuOpen = false">Skills</router-link>
        <router-link :to="{ path: '/', query: { action: 'settings' } }" class="mob-link" @click="menuOpen = false">Settings</router-link>
      </div>
    </div>

    <div class="skills-content">
      <div class="skills-header">
        <h1 class="skills-title">Skills</h1>
        <button @click="openAddSkill" class="btn-pri">+ Add Skill</button>
      </div>

      <!-- Filter pills — dynamically from skillPresetTags -->
      <div class="category-pills">
        <button v-for="cat in categories" :key="cat" :class="['pill', { 'pill-active': selectedCategory === cat }]" @click="selectedCategory = cat">{{ cat }}</button>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="skills-grid" aria-label="正在加载技能">
        <div v-for="n in 6" :key="n" class="skeleton skill-skeleton">
          <div class="skeleton-line-short"></div>
          <div class="skeleton-line-mid"></div>
          <div class="skeleton-line-long"></div>
        </div>
      </div>

      <div v-else-if="filteredSkills.length === 0" class="empty-state">
        <p class="empty-title">No skills yet</p>
        <p class="empty-desc">Add skills from your favorite GitHub collections.</p>
        <button @click="openAddSkill" class="btn-pri">+ Add Skill</button>
      </div>

      <div v-else class="skills-grid">
        <div v-for="s in filteredSkills" :key="s.id" class="skill-card">
          <div class="skill-head">
            <span class="skill-cat">{{ s.category }}</span>
            <span v-if="s.installed" class="installed-badge">✓ Installed</span>
          </div>
          <h3 class="skill-name">{{ s.name }}</h3>
          <p class="skill-desc">{{ s.description || 'No description' }}</p>
          <div v-if="s.tags && s.tags.length" class="card-tags">
            <span v-for="t in s.tags" :key="t" class="card-tag">{{ t }}</span>
          </div>
          <div class="skill-footer">
            <a v-if="s.githubUrl" :href="s.githubUrl" target="_blank" rel="noopener" class="skill-link">GitHub →</a>
            <div class="skill-actions">
              <button @click="editSkill(s)" class="action-btn" title="Edit" aria-label="编辑">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
              </button>
              <button @click="deleteSkill(s.id)" class="action-btn action-danger" title="Delete" aria-label="删除">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Skill Modal -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-mask" @click.self="closeModal">
        <div class="modal-box modal-skill">
          <div class="modal-head">
            <h2 class="modal-title">{{ editingSkill ? 'Edit Skill' : 'Add Skill' }}</h2>
            <button @click="closeModal" class="modal-x" aria-label="关闭">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </div>

          <form @submit.prevent="submitSkill" class="skill-form">
            <div class="form-group">
              <label>Name *</label>
              <input v-model="form.name" required placeholder="e.g. TDD Master" class="form-input" />
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea v-model="form.description" placeholder="What does this skill do?" class="form-input form-textarea" rows="4"></textarea>
            </div>
            <div class="form-group">
              <label>GitHub URL</label>
              <input v-model="form.githubUrl" placeholder="https://github.com/..." class="form-input" />
            </div>
            <!-- Category dropdown — from skillPresetTags -->
            <div class="form-group">
              <label>Category *</label>
              <select v-model="form.category" required class="form-select">
                <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
                <option value="__custom__">Custom...</option>
              </select>
            </div>
            <!-- Tags — using skillPresetTags as checkboxes -->
            <div class="form-group">
              <div class="flex items-center justify-between">
                <label>Tags</label>
                <button type="button" @click="openSkillTagMgmt" class="btn-link">Manage</button>
              </div>
              <div class="tag-checkboxes">
                <label v-for="t in skillPresetTags" :key="t" class="tag-cb">
                  <input type="checkbox" :value="t" v-model="form.tags" class="cb-input" />
                  <span>{{ t }}</span>
                </label>
              </div>
              <div v-if="form.tags.length" class="tag-pills">
                <span v-for="t in form.tags" :key="t" class="pill-tag">
                  {{ t }}
                  <button type="button" @click="removeSkillTag(t)" class="pill-x" aria-label="移除标签">×</button>
                </span>
              </div>
            </div>
            <div class="form-group">
              <label>Notes</label>
              <textarea v-model="form.notes" class="form-input form-textarea" placeholder="Personal notes..." rows="3"></textarea>
            </div>
            <div class="form-group-check">
              <label class="check-label">
                <input type="checkbox" v-model="form.installed" class="cb" />
                <span>Installed</span>
              </label>
            </div>

            <div class="form-actions">
              <button type="button" @click="closeModal" class="btn-sec">Cancel</button>
              <button type="submit" class="btn-pri">{{ editingSkill ? 'Save' : 'Add' }}</button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- Tag Management Modal — manages skillPresetTags -->
    <Transition name="modal">
      <div v-if="showSkillTagMgmt" class="modal-mask" @click.self="showSkillTagMgmt = false">
        <div class="modal-box modal-tag">
          <h3 class="modal-title mb-4">Manage Tags</h3>
          <div class="mb-4">
            <p class="label-sm">Preset Tags <span class="hint">(affects filter pills &amp; tag options)</span></p>
            <div v-if="!skillPresetTags.length" class="hint-empty">No preset tags</div>
            <div v-else class="tag-list">
              <div v-for="(t, i) in skillPresetTags" :key="t" class="tag-row">
                <span>{{ t }}</span>
                <button @click="delSkillPreset(i)" class="del-btn">Delete</button>
              </div>
            </div>
          </div>
          <div class="mb-4">
            <p class="label-sm">Add Preset Tag</p>
            <div class="flex gap-2">
              <input v-model="newSkillPreset" placeholder="Tag name" class="form-input flex-1" @keyup.enter="addSkillPreset" />
              <button @click="addSkillPreset" class="btn-pri text-sm">Add</button>
            </div>
          </div>
          <button @click="showSkillTagMgmt = false" class="btn-pri w-full">Done</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { skillsDB, settingsDB } from '../db';
import { useToast } from '../composables/useToast';

const { success, error } = useToast();
const allSkills = ref([]);
const loading = ref(true);
const selectedCategory = ref('All');
const menuOpen = ref(false);
const showModal = ref(false);
const editingSkill = ref(null);
const showSkillTagMgmt = ref(false);
const skillPresetTags = ref([]);
const newSkillPreset = ref('');

// Categories = All + skillPresetTags
const categories = computed(() => ['All', ...skillPresetTags.value]);

const filteredSkills = computed(() => {
  if (selectedCategory.value === 'All') return allSkills.value;
  return allSkills.value.filter(s => s.category === selectedCategory.value);
});

const form = ref({
  name: '', description: '', githubUrl: '',
  category: '', tags: [], notes: '', installed: false
});

const loadSkillTags = async () => {
  const settings = await settingsDB.get();
  skillPresetTags.value = settings.skillPresetTags || [];
};

const reloadSkills = async () => {
  loading.value = true;
  try {
    allSkills.value = await skillsDB.getAll();
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await loadSkillTags();
  await reloadSkills();
});

const openAddSkill = () => {
  editingSkill.value = null;
  form.value = {
    name: '', description: '', githubUrl: '',
    category: skillPresetTags.value[0] || '其他',
    tags: [], notes: '', installed: false
  };
  showModal.value = true;
};

const editSkill = (skill) => {
  editingSkill.value = skill;
  form.value = {
    name: skill.name,
    description: skill.description || '',
    githubUrl: skill.githubUrl || '',
    category: skill.category || '其他',
    tags: skill.tags ? [...skill.tags] : [],
    notes: skill.notes || '',
    installed: !!skill.installed
  };
  showModal.value = true;
};

const closeModal = () => { showModal.value = false; editingSkill.value = null; };

const removeSkillTag = (tag) => {
  const idx = form.value.tags.indexOf(tag);
  if (idx !== -1) form.value.tags.splice(idx, 1);
};

// Tag management — affects skill-specific preset tags
const openSkillTagMgmt = async () => {
  await loadSkillTags();
  newSkillPreset.value = '';
  showSkillTagMgmt.value = true;
};

const addSkillPreset = async () => {
  const t = newSkillPreset.value.trim();
  if (!t || skillPresetTags.value.includes(t)) return;
  skillPresetTags.value.push(t);
  await settingsDB.update({ skillPresetTags: [...skillPresetTags.value] });
  newSkillPreset.value = '';
};

const delSkillPreset = async (i) => {
  if (!confirm(`Delete preset tag?`)) return;
  const deleted = skillPresetTags.value[i];
  skillPresetTags.value.splice(i, 1);
  await settingsDB.update({ skillPresetTags: [...skillPresetTags.value] });
  // Reset filter if the selected category was deleted
  if (selectedCategory.value === deleted) selectedCategory.value = 'All';
};

const submitSkill = async () => {
  try {
    if (editingSkill.value) {
      await skillsDB.update(editingSkill.value.id, form.value);
      success('技能已更新');
    } else {
      await skillsDB.add(form.value);
      success('技能已添加');
    }
    closeModal();
    await reloadSkills();
  } catch (e) {
    console.error('Save skill failed:', e);
    error('保存失败:' + e.message);
  }
};

const deleteSkill = async (id) => {
  if (!confirm('Delete this skill?')) return;
  await skillsDB.delete(id);
  await reloadSkills();
};
</script>

<style scoped>
.skills-page { min-height: 100dvh; background: var(--bg); }
.skills-navbar {
  position: sticky; top: 0; z-index: 50;
  background: rgba(251, 249, 243, 0.95); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line); padding: 14px 20px;
}
@media (min-width: 640px) { .skills-navbar { padding: 18px 32px; } }
.nav-inner { display: flex; justify-content: space-between; align-items: center; }
.back-link {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 50%;
  border: 1.5px solid var(--line-strong); color: var(--ink-soft);
  text-decoration: none; font-size: 14px; line-height: 1; padding: 0;
  transition: all 0.2s;
}
.back-link:hover { border-color: var(--accent); color: var(--accent); }
.logo-link { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.logo-asterisk { font-size: 25px; letter-spacing: -0.02em; user-select: none; line-height: 1; color: var(--accent); }
@media (min-width: 640px) { .logo-asterisk { font-size: 30px; } }
.logo-text { font-family: var(--font-heading); font-size: 21px; letter-spacing: -0.02em; }
@media (min-width: 640px) { .logo-text { font-size: 26px; } }
.desk-links { display: none; gap: 30px; align-items: center; }
@media (min-width: 768px) { .desk-links { display: flex; } }
.nav-btn { position: relative; font-size: 20px; color: var(--ink); background: none; border: none; text-decoration: none; cursor: pointer; transition: color 0.2s; font-family: var(--font-body); padding: 4px 2px; }
.nav-btn::after { content: ''; position: absolute; left: 0; right: 100%; bottom: 0; height: 2px; background: var(--accent); transition: right 0.25s ease; }
.nav-btn:hover::after, .nav-btn.nav-active::after { right: 0; }
.nav-btn:hover, .nav-btn.nav-active { color: var(--accent); }
.hamburger { display: flex; flex-direction: column; align-items: center; gap: 5px; background: none; border: none; cursor: pointer; padding: 0; }
@media (min-width: 768px) { .hamburger { display: none; } }
.h-bar { display: block; width: 24px; height: 2px; background: var(--ink); transition: all 0.3s; }
.h1-open { transform: rotate(45deg) translateY(7px); }
.h2-open { opacity: 0; }
.h3-open { transform: rotate(-45deg) translateY(-7px); }
.mob-overlay { position: fixed; inset: 0; z-index: 49; background: rgba(251, 249, 243, 0.96); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding-left: 32px; gap: 32px; opacity: 0; pointer-events: none; transition: opacity 0.3s; }
.mob-show { opacity: 1; pointer-events: auto; }
.mob-links { display: flex; flex-direction: column; gap: 32px; }
.mob-link { font-size: 32px; font-weight: 500; color: var(--ink); text-decoration: none; font-family: var(--font-body); }
.mob-link:hover { color: var(--accent); }
.skills-content { max-width: 1100px; margin: 0 auto; padding: 40px 20px 64px; }
.skills-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; }
.skills-title { font-family: var(--font-heading); font-size: 32px; font-weight: 600; color: var(--ink); letter-spacing: -0.02em; margin: 0; }
.category-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.pill { padding: 7px 16px; border: 1px solid var(--line); border-radius: 999px; font-size: 13px; cursor: pointer; background: var(--surface); color: var(--ink-soft); transition: all 0.2s; font-family: var(--font-body); }
.pill:hover { border-color: var(--accent); color: var(--accent); }
.pill-active { background: var(--ink); color: #fff; border-color: var(--ink); }
.empty-state { text-align: center; padding: 80px 0; }
.empty-title { font-size: 22px; font-weight: 500; color: var(--ink); margin-bottom: 8px; }
.empty-desc { color: var(--ink-faint); margin-bottom: 24px; }
.skills-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
.skill-card {
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg);
  padding: 20px; display: flex; flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease; box-shadow: var(--shadow-card);
  animation: card-in 0.45s ease both;
}
.skill-card:hover { box-shadow: var(--shadow-lift); transform: translateY(-4px); }
.skill-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.skill-cat { font-size: 11px; font-weight: 500; color: var(--accent-deep); background: var(--accent-soft); padding: 4px 9px; border-radius: 6px; }
.installed-badge { font-size: 11px; font-weight: 500; color: var(--success); background: var(--success-soft); padding: 4px 9px; border-radius: 6px; }
.skill-name { font-family: var(--font-heading); font-size: 17px; font-weight: 600; color: var(--ink); letter-spacing: -0.01em; margin: 0 0 6px; }
.skill-desc { font-size: 14px; color: var(--ink-soft); line-height: 1.55; flex: 1; margin: 0 0 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
.card-tag { display: inline-block; padding: 2px 8px; background: var(--accent-soft); color: var(--accent-deep); border-radius: 6px; font-size: 11px; font-weight: 500; }
.skill-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--line); padding-top: 12px; }
.skill-link { font-size: 13px; color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
.skill-link:hover { color: var(--accent-deep); }
.skill-actions { display: flex; gap: 6px; }
.action-btn { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; background: none; border: none; cursor: pointer; border-radius: 8px; color: var(--ink-faint); transition: all 0.2s; }
.action-btn:hover { background: var(--surface-soft); color: var(--ink); }
.action-danger:hover { background: var(--danger-soft); color: var(--danger); }
.modal-mask { position: fixed; inset: 0; z-index: 100; background: rgba(23, 21, 15, 0.45); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; }
.modal-box { background: var(--surface); border-radius: var(--radius-xl); width: 100%; overflow-y: auto; max-height: 85dvh; border: 1px solid var(--line); box-shadow: var(--shadow-modal); }
.modal-skill { max-width: 520px; padding: 32px; }
.modal-tag { max-width: 460px; padding: 32px; }
.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.modal-title { font-size: 22px; font-weight: 600; font-family: var(--font-heading); letter-spacing: -0.01em; margin: 0; }
.modal-x { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: none; background: none; cursor: pointer; color: var(--ink-faint); transition: all 0.2s; }
.modal-x:hover { background: var(--surface-soft); color: var(--ink); }
.skill-form { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 500; color: var(--ink-soft); }
.form-input, .form-select { padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; font-size: 14px; outline: none; font-family: var(--font-body); background: var(--surface); transition: border-color 0.2s, box-shadow 0.2s; }
.form-input:focus, .form-select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(164, 94, 28, 0.10); }
.form-textarea { resize: vertical; min-height: 60px; }
.form-group-check { display: flex; align-items: center; }
.check-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; }
.cb { width: 16px; height: 16px; accent-color: var(--accent); }
.btn-link { background: none; border: none; color: var(--accent); text-decoration: underline; text-underline-offset: 2px; font-size: 13px; cursor: pointer; font-family: var(--font-body); }
.tag-checkboxes { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-cb { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; font-size: 14px; }
.cb-input { width: 16px; height: 16px; accent-color: var(--accent); }
.tag-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill-tag { display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px; background: var(--accent-soft); color: var(--accent-deep); border-radius: 8px; font-size: 13px; }
.pill-x { background: none; border: none; cursor: pointer; font-size: 16px; color: var(--accent); line-height: 1; padding: 0; }
.pill-x:hover { color: var(--accent-deep); }
.tag-list { display: flex; flex-direction: column; gap: 4px; }
.tag-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: var(--surface-soft); border: 1px solid var(--line); border-radius: 10px; font-size: 14px; }
.del-btn { background: none; border: none; color: var(--danger); cursor: pointer; font-size: 12px; }
.del-btn:hover { text-decoration: underline; }
.label-sm { font-size: 13px; font-weight: 500; color: var(--ink-soft); margin-bottom: 6px; }
.form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 4px; }
.btn-pri { padding: 11px 22px; background: var(--ink); color: #fff; border: none; border-radius: 12px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: var(--font-body); transition: transform 0.2s, background 0.2s, box-shadow 0.2s; }
.btn-pri:hover { background: var(--accent-deep); box-shadow: var(--shadow-lift); }
.btn-pri:active { transform: scale(0.97); }
.btn-sec { padding: 11px 22px; background: var(--surface); color: var(--ink-soft); border: 1px solid var(--line); border-radius: 12px; font-size: 14px; cursor: pointer; font-family: var(--font-body); transition: transform 0.2s, background 0.2s, border-color 0.2s; }
.btn-sec:hover { background: var(--surface-soft); border-color: var(--line-strong); }
.btn-sec:active { transform: scale(0.97); }

/* 骨架屏 */
.skill-skeleton { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
.skill-skeleton .skeleton-line-short { width: 40%; height: 14px; }
.skill-skeleton .skeleton-line-mid { width: 75%; height: 14px; }
.skill-skeleton .skeleton-line-long { width: 100%; height: 12px; }

/* 辅助文字 */
.hint { font-weight: 400; color: var(--ink-faint); }
.hint-empty { font-size: 13px; color: var(--ink-faint); padding: 8px 0; }
</style>

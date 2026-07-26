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
          <router-link to="/" class="nav-btn">Add Post</router-link>
          <router-link to="/skills" class="nav-btn nav-active">Skills</router-link>
          <router-link to="/" class="nav-btn">Settings</router-link>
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
        <router-link to="/" class="mob-link" @click="menuOpen = false">Add Post</router-link>
        <router-link to="/skills" class="mob-link" @click="menuOpen = false">Skills</router-link>
        <router-link to="/" class="mob-link" @click="menuOpen = false">Settings</router-link>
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

      <div v-if="filteredSkills.length === 0" class="empty-state">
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
              <button @click="editSkill(s)" class="action-btn" title="Edit">✏️</button>
              <button @click="deleteSkill(s.id)" class="action-btn" title="Delete">🗑️</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Skill Modal -->
    <div v-if="showModal" class="modal-mask" @click.self="closeModal">
      <div class="modal-box modal-skill">
        <div class="modal-head">
          <h2 class="modal-title">{{ editingSkill ? 'Edit Skill' : 'Add Skill' }}</h2>
          <button @click="closeModal" class="modal-x">✕</button>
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
            <div style="display:flex;align-items:center;justify-content:space-between;">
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
                <button type="button" @click="removeSkillTag(t)" class="pill-x">×</button>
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

    <!-- Tag Management Modal — manages skillPresetTags -->
    <div v-if="showSkillTagMgmt" class="modal-mask" @click.self="showSkillTagMgmt = false">
      <div class="modal-box modal-tag">
        <h3 class="modal-title" style="margin-bottom:16px;">Manage Tags</h3>
        <div style="margin-bottom:16px;">
          <p class="label-sm">Preset Tags <span style="font-weight:400;color:#9ca3af;">(affects filter pills &amp; tag options)</span></p>
          <div v-if="!skillPresetTags.length" style="font-size:13px;color:#9ca3af;padding:8px 0;">No preset tags</div>
          <div v-else class="tag-list">
            <div v-for="(t, i) in skillPresetTags" :key="t" class="tag-row">
              <span>{{ t }}</span>
              <button @click="delSkillPreset(i)" class="del-btn">Delete</button>
            </div>
          </div>
        </div>
        <div style="margin-bottom:16px;">
          <p class="label-sm">Add Preset Tag</p>
          <div style="display:flex;gap:8px;">
            <input v-model="newSkillPreset" placeholder="Tag name" class="form-input" style="flex:1;" @keyup.enter="addSkillPreset" />
            <button @click="addSkillPreset" class="btn-pri" style="font-size:13px;">Add</button>
          </div>
        </div>
        <button @click="showSkillTagMgmt = false" class="btn-pri" style="width:100%;">Done</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { skillsDB, settingsDB } from '../db';

const allSkills = ref([]);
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
  allSkills.value = await skillsDB.getAll();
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
    } else {
      await skillsDB.add(form.value);
    }
    closeModal();
    await reloadSkills();
  } catch (e) {
    console.error('Save skill failed:', e);
    alert('Save failed: ' + e.message);
  }
};

const deleteSkill = async (id) => {
  if (!confirm('Delete this skill?')) return;
  await skillsDB.delete(id);
  await reloadSkills();
};
</script>

<style scoped>
.skills-page { min-height: 100vh; background: #FCFAF4; }
.skills-navbar {
  position: sticky; top: 0; z-index: 50;
  background: rgba(252,250,244,0.95); backdrop-filter: blur(8px);
  border-bottom: 1px solid #E5E5E5; padding: 16px 20px;
}
@media (min-width: 640px) { .skills-navbar { padding: 20px 32px; } }
.nav-inner { display: flex; justify-content: space-between; align-items: center; }
.back-link {
  display: inline-flex; align-items: center; justify-content: center;
  width: 25px; height: 25px; border-radius: 50%;
  border: 1.5px solid #D4D4D4; color: #6B7280;
  text-decoration: none; font-size: 14px; line-height: 1; padding: 0;
  transition: all 0.2s;
}
.back-link:hover { border-color: #000; color: #000; }
.logo-link { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #000; }
.logo-asterisk { font-size: 25px; letter-spacing: -0.02em; user-select: none; line-height: 1; }
@media (min-width: 640px) { .logo-asterisk { font-size: 30px; } }
.logo-text { font-family: var(--font-heading); font-size: 21px; letter-spacing: -0.02em; }
@media (min-width: 640px) { .logo-text { font-size: 26px; } }
.desk-links { display: none; gap: 32px; }
@media (min-width: 768px) { .desk-links { display: flex; } }
.nav-btn { font-size: 20px; color: #000; background: none; border: none; text-decoration: none; cursor: pointer; transition: opacity 0.2s; font-family: var(--font-body); padding: 0; }
.nav-btn:hover { opacity: 0.6; }
.nav-active { text-decoration: underline; text-underline-offset: 2px; }
.hamburger { display: flex; flex-direction: column; align-items: center; gap: 5px; background: none; border: none; cursor: pointer; padding: 0; }
@media (min-width: 768px) { .hamburger { display: none; } }
.h-bar { display: block; width: 24px; height: 2px; background: #000; transition: all 0.3s; }
.h1-open { transform: rotate(45deg) translateY(7px); }
.h2-open { opacity: 0; }
.h3-open { transform: rotate(-45deg) translateY(-7px); }
.mob-overlay { position: fixed; inset: 0; z-index: 49; background: rgba(255,255,255,0.95); backdrop-filter: blur(8px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding-left: 32px; gap: 32px; opacity: 0; pointer-events: none; transition: opacity 0.3s; }
.mob-show { opacity: 1; pointer-events: auto; }
.mob-links { display: flex; flex-direction: column; gap: 32px; }
.mob-link { font-size: 32px; font-weight: 500; color: #000; text-decoration: none; font-family: var(--font-body); }
.skills-content { max-width: 1100px; margin: 0 auto; padding: 40px 20px 64px; }
.skills-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; }
.skills-title { font-family: var(--font-heading); font-size: 32px; font-weight: 600; color: #1A1A1A; margin: 0; }
.category-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.pill { padding: 6px 16px; border: 1px solid #D4D4D4; border-radius: 20px; font-size: 13px; cursor: pointer; background: #fff; color: #555; transition: all 0.2s; font-family: var(--font-body); }
.pill:hover { border-color: #000; }
.pill-active { background: #000; color: #fff; border-color: #000; }
.empty-state { text-align: center; padding: 80px 0; }
.empty-title { font-size: 22px; font-weight: 500; color: #1A1A1A; margin-bottom: 8px; }
.empty-desc { color: #999; margin-bottom: 20px; }
.skills-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
.skill-card { background: #fff; border: 1px solid #E5E5E5; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; transition: box-shadow 0.2s; }
.skill-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
.skill-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.skill-cat { font-size: 11px; font-weight: 500; color: #B45309; background: #FFFBEB; padding: 3px 8px; border-radius: 4px; }
.installed-badge { font-size: 11px; font-weight: 500; color: #065f46; background: #d1fae5; padding: 3px 8px; border-radius: 4px; }
.skill-name { font-family: var(--font-heading); font-size: 17px; font-weight: 600; color: #1A1A1A; margin: 0 0 6px; }
.skill-desc { font-size: 14px; color: #6B7280; line-height: 1.5; flex: 1; margin: 0 0 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
.card-tag { display: inline-block; padding: 2px 8px; background: #FFFBEB; color: #B45309; border-radius: 4px; font-size: 11px; font-weight: 500; }
.skill-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f3f4f6; padding-top: 12px; }
.skill-link { font-size: 13px; color: #000; text-decoration: underline; text-underline-offset: 2px; }
.skill-link:hover { opacity: 0.6; }
.skill-actions { display: flex; gap: 6px; }
.action-btn { background: none; border: none; cursor: pointer; font-size: 14px; padding: 4px; border-radius: 4px; line-height: 1; }
.action-btn:hover { background: #f5f5f5; }
.modal-mask { position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; padding: 20px; }
.modal-box { background: #fff; border-radius: 16px; width: 100%; overflow-y: auto; max-height: 85vh; }
.modal-skill { max-width: 500px; padding: 28px; }
.modal-tag { max-width: 440px; padding: 28px; }
.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.modal-title { font-size: 22px; font-weight: 600; font-family: var(--font-body); margin: 0; }
.modal-x { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: none; background: none; cursor: pointer; font-size: 18px; color: #999; }
.modal-x:hover { background: #f3f4f6; color: #333; }
.skill-form { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 500; color: #555; }
.form-input, .form-select { padding: 9px 12px; border: 1px solid #D4D4D4; border-radius: 8px; font-size: 14px; outline: none; font-family: var(--font-body); }
.form-input:focus, .form-select:focus { border-color: #000; }
.form-textarea { resize: vertical; min-height: 60px; }
.form-group-check { display: flex; align-items: center; }
.check-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; }
.cb { width: 16px; height: 16px; accent-color: #000; }
.btn-link { background: none; border: none; color: #000; text-decoration: underline; font-size: 13px; cursor: pointer; font-family: var(--font-body); }
.tag-checkboxes { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-cb { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; font-size: 14px; }
.cb-input { width: 16px; height: 16px; accent-color: #000; }
.tag-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill-tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: #FFFBEB; color: #B45309; border-radius: 6px; font-size: 13px; }
.pill-x { background: none; border: none; cursor: pointer; font-size: 16px; color: #B45309; line-height: 1; padding: 0; }
.tag-list { display: flex; flex-direction: column; gap: 4px; }
.tag-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #f9fafb; border-radius: 8px; font-size: 14px; }
.del-btn { background: none; border: none; color: #dc2626; cursor: pointer; font-size: 12px; }
.del-btn:hover { text-decoration: underline; }
.label-sm { font-size: 13px; font-weight: 500; color: #555; margin-bottom: 6px; }
.form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 4px; }
.btn-pri { padding: 10px 20px; background: #000; color: #fff; border: none; border-radius: 8px; font-size: 14px; cursor: pointer; font-family: var(--font-body); }
.btn-pri:hover { opacity: 0.85; }
.btn-sec { padding: 10px 20px; background: #fff; color: #333; border: 1px solid #D4D4D4; border-radius: 8px; font-size: 14px; cursor: pointer; font-family: var(--font-body); }
.btn-sec:hover { background: #f9fafb; }
</style>

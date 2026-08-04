<template>
  <div class="app-root">
    <!-- ── Navbar ── -->
    <nav class="navbar">
      <div class="nav-inner">
        <router-link to="/" class="logo-link">
          <span class="logo-asterisk">✳︎</span>
          <span class="logo-text">Knowledge Base®</span>
        </router-link>

        <div class="desk-links">
          <button @click="openAddPost" class="nav-btn">Add Post</button>
          <router-link to="/skills" class="nav-link-btn">Skills</router-link>
          <button @click="openSettings" class="nav-btn">Settings</button>
        </div>

        <button class="hamburger" @click="toggleMenu" aria-label="Menu">
          <span class="h-bar" :class="{ 'h1-open': menuOpen }"></span>
          <span class="h-bar" :class="{ 'h2-open': menuOpen }"></span>
          <span class="h-bar" :class="{ 'h3-open': menuOpen }"></span>
        </button>
      </div>
    </nav>

    <!-- Mobile overlay -->
    <div class="mob-overlay" :class="{ 'mob-show': menuOpen }" @click.self="menuOpen = false">
      <div class="mob-links">
        <button @click="menuOpen = false; openAddPost()" class="mob-link">Add Post</button>
        <router-link to="/skills" class="mob-link" @click="menuOpen = false">Skills</router-link>
        <button @click="menuOpen = false; openSettings()" class="mob-link">Settings</button>
      </div>
    </div>

    <!-- ════════════════════════════════════════════════════════
         HERO SECTION
         ════════════════════════════════════════════════════════ -->
    <section class="hero-section">
      <div class="hero-inner">
        <div class="blur-label">
          Curiosity leaves a trail.<br />
          Follow it back.
        </div>
        <p class="type-wrap">
          {{ typedText }}
          <span v-if="!typingDone" class="cursor"></span>
        </p>
      </div>

      <!-- Scroll-down arrow -->
      <button class="scroll-arrow" @click="scrollToPosts" aria-label="Scroll to posts">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M7 13l5 5 5-5M7 6l5 5 5-5"/>
        </svg>
      </button>
    </section>

    <!-- ════════════════════════════════════════════════════════
         POSTS SECTION (scrolls over the video background)
         ════════════════════════════════════════════════════════ -->
    <section ref="postsSectionRef" class="posts-section">
      <!-- Toolbar -->
      <div class="posts-toolbar">
        <div class="toolbar-search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="toolbar-search-icon">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input v-model="searchQ" type="text" placeholder="搜索标题或标签…" class="toolbar-input" @input="doSearch" aria-label="搜索帖子" />
        </div>
        <select v-model="pf" class="toolbar-select" @change="applyFilters" aria-label="平台筛选">
          <option value="all">All platforms</option>
          <option value="xiaohongshu">Xiaohongshu</option>
          <option value="youtube">YouTube</option>
          <option value="x">X</option>
          <option value="other">Other</option>
        </select>
        <select v-model="rf" class="toolbar-select" @change="applyFilters" aria-label="阅读状态筛选">
          <option value="all">All</option>
          <option value="read">Read</option>
          <option value="unread">Unread</option>
        </select>
        <select v-model="so" class="toolbar-select" @change="applyFilters" aria-label="排序方式">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="post-grid" aria-label="正在加载帖子">
        <div v-for="n in 6" :key="n" class="skeleton-card">
          <div class="skeleton skeleton-thumb"></div>
          <div class="skeleton-card-body">
            <div class="skeleton skeleton-line w-3/4"></div>
            <div class="skeleton skeleton-line w-1/2"></div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else-if="filtered.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <p class="empty-title">还没有收藏</p>
        <p class="empty-text">把值得回看的帖子存进来,开始建立你的知识库。</p>
        <button @click="openAddPost" class="empty-btn">+ 添加第一篇帖子</button>
      </div>

      <!-- Post grid -->
      <div v-else class="post-grid">
        <PostCard
          v-for="p in filtered"
          :key="p.id"
          :post="p"
          @update="reloadPosts"
          @click="openDetail(p)"
        />
      </div>
    </section>

    <!-- ════════════════════════════════════════════════════════
         MODALS
         ════════════════════════════════════════════════════════ -->

    <!-- Add Post Modal -->
    <Transition name="modal">
      <div v-if="showAdd" class="modal-mask" @click.self="closeAddPost">
        <div class="modal-box modal-addpost">
          <div class="modal-head">
            <h2 class="modal-title">Add Post</h2>
            <button @click="closeAddPost" class="modal-x" aria-label="关闭">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </div>

          <form @submit.prevent="submitPost" class="add-form">
            <div class="form-group">
              <label>URL *</label>
              <div class="flex gap-2">
                <input v-model="form.url" type="url" required placeholder="Paste link..." class="form-input flex-1" />
                <button type="button" @click="autoFill" class="btn-ghost">自动填充</button>
              </div>
            </div>
            <div class="form-group">
              <label>Title *</label>
              <input v-model="form.title" required placeholder="Post title" class="form-input" />
            </div>
            <div class="form-group">
              <label>Author</label>
              <input v-model="form.author" placeholder="Author" class="form-input" />
            </div>
            <div class="form-group">
              <label>Thumbnail URL</label>
              <input v-model="form.thumb" placeholder="Image URL" class="form-input" />
              <img v-if="form.thumb" :src="form.thumb" class="thumb-preview" />
            </div>
            <div class="form-group">
              <div class="flex items-center justify-between">
                <label>Tags</label>
                <button type="button" @click="showTagMgmt = true" class="btn-link">Manage</button>
              </div>
              <div class="tag-checkboxes">
                <label v-for="t in presetTags" :key="t" class="tag-cb">
                  <input type="checkbox" :value="t" v-model="form.tags" class="cb-input" />
                  <span>{{ t }}</span>
                </label>
              </div>
              <div v-if="form.tags.length" class="tag-pills">
                <span v-for="t in form.tags" :key="t" class="pill">
                  {{ t }} <button type="button" @click="removeTag(t)" class="pill-x" aria-label="移除标签">×</button>
                </span>
              </div>
            </div>
            <div class="form-group">
              <label>Platform</label>
              <select v-model="form.platform" class="form-select">
                <option value="xiaohongshu">Xiaohongshu</option>
                <option value="youtube">YouTube</option>
                <option value="x">X</option>
                <option value="other">Other</option>
                <option value="__custom__">Custom...</option>
              </select>
              <input v-if="form.platform === '__custom__'" v-model="form.customPlatform" placeholder="Platform name..." class="form-input mt-2" />
            </div>
            <div class="form-actions">
              <button type="button" @click="closeAddPost" class="btn-sec">Cancel</button>
              <button type="submit" class="btn-pri">Save</button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- Tag Management Modal (inside Add Post) -->
    <Transition name="modal">
      <div v-if="showTagMgmt" class="modal-mask" @click.self="showTagMgmt = false">
        <div class="modal-box modal-tag">
          <h3 class="modal-title mb-4">Manage Tags</h3>
          <div class="mb-4">
            <p class="label-sm">Preset Tags</p>
            <div v-if="!presetTags.length" class="text-sm text-gray-400 py-2">No preset tags</div>
            <div v-else class="tag-list">
              <div v-for="(t, i) in presetTags" :key="t" class="tag-row">
                <span>{{ t }}</span>
                <button @click="delPreset(i)" class="del-btn">Delete</button>
              </div>
            </div>
          </div>
          <div class="mb-4">
            <p class="label-sm">Add Preset Tag</p>
            <div class="flex gap-2">
              <input v-model="newPreset" placeholder="Tag name" class="form-input flex-1" @keyup.enter="addPreset" />
              <button @click="addPreset" class="btn-pri text-sm">Add</button>
            </div>
          </div>
          <div class="mb-4">
            <p class="label-sm">Custom Tag <span class="text-gray-400 font-normal">(this post only)</span></p>
            <div class="flex gap-2">
              <input v-model="customTag" placeholder="Temporary tag" class="form-input flex-1" @keyup.enter="addCustom" />
              <button @click="addCustom" class="btn-sec text-sm">Add</button>
            </div>
          </div>
          <button @click="showTagMgmt = false" class="btn-pri w-full">Done</button>
        </div>
      </div>
    </Transition>

    <!-- Settings Modal -->
    <Transition name="modal">
      <div v-if="showSettings" class="modal-mask" @click.self="closeSettings">
        <div class="modal-box modal-settings">
          <div class="modal-head">
            <h2 class="modal-title">Stats &amp; Settings</h2>
            <button @click="closeSettings" class="modal-x" aria-label="关闭">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </div>

          <!-- Stats -->
          <div class="mb-6">
            <div class="stat-grid">
              <div class="stat-cell"><span class="stat-num amber">{{ st.total }}</span><span class="stat-label">Total</span></div>
              <div class="stat-cell"><span class="stat-num green">{{ st.read }}</span><span class="stat-label">Read</span></div>
              <div class="stat-cell"><span class="stat-num">{{ st.unread }}</span><span class="stat-label">Unread</span></div>
              <div class="stat-cell"><span class="stat-num amber">{{ st.weeklyRead }}</span><span class="stat-label">This week</span></div>
              <div class="stat-cell"><span class="stat-num amber">{{ st.monthlyNotes }}</span><span class="stat-label">Notes this month</span></div>
              <div class="stat-cell"><span class="stat-num amber">{{ st.consecutiveDays }}</span><span class="stat-label">Streak</span></div>
            </div>
            <div class="readrate-bar">
              <span class="text-sm text-gray-500">Read rate</span>
              <span class="text-2xl font-bold amber-txt">{{ st.readRate }}%</span>
              <div class="bar-track"><div class="bar-fill" :style="{ width: st.readRate + '%' }"></div></div>
            </div>
          </div>

          <!-- Data management -->
          <div class="space-y-3">
            <button @click="exportData" class="btn-pri w-full">Export Data (JSON)</button>
            <div>
              <input ref="fileInput" type="file" accept=".json" @change="importData" class="hidden" />
              <button @click="$refs.fileInput.click()" class="btn-sec w-full">Import Data (JSON)</button>
            </div>
            <button @click="clearAll" class="btn-del w-full">Clear All Data</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Post Detail Modal -->
    <PostDetail
      v-if="detailPost"
      :post="detailPost"
      :visible="showDetail"
      @close="closeDetail"
      @update="onDetailUpdate"
      @deleted="onDeleted"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { postDB, skillsDB, settingsDB, db } from '../db';
import { useStats } from '../composables/useStats';
import { useToast } from '../composables/useToast';
import PostCard from '../components/PostCard.vue';
import PostDetail from '../components/PostDetail.vue';
import { useTypewriterState } from '../composables/useTypewriterState';

const route = useRoute();
const router = useRouter();
const { success, error } = useToast();

// ── Nav ──
const menuOpen = ref(false);
const toggleMenu = () => { menuOpen.value = !menuOpen.value; };

// ── Typewriter ──
const typedText = ref('');
const { played: typewriterPlayed, markPlayed: markTypewriterPlayed } = useTypewriterState();

const typingDone = ref(false);
const typewriterStarted = ref(false);
const FULL_TEXT = "Every link you keep is a thread in a larger thought. Your archive of ideas, under your control.";

const startTypewriter = () => {
  if (typewriterStarted.value) return;
  typewriterStarted.value = true;
  markTypewriterPlayed();

  // 在用户点击事件中立即创建并播放音频（满足浏览器自动播放策略）
  const audio = new Audio(`${import.meta.env.BASE_URL}sounds/typewriter-key.mp3`);
  audio.loop = true;
  audio.volume = 0; // 先静音
  audio.play().catch(() => {}); // 此时播放，浏览器允许（有用户手势）

  setTimeout(() => {
    audio.volume = 0.6; // 600ms 后开声音，与文字动画同步

    let i = 0;
    const iv = setInterval(() => {
      if (i < FULL_TEXT.length) {
        typedText.value += FULL_TEXT[i];
        i++;
      } else {
        clearInterval(iv);
        typingDone.value = true;
        audio.pause();
        audio.src = '';
        audio.load();
      }
    }, 38);
  }, 600);
};

onMounted(() => {
  if (typewriterPlayed.value) {
    typedText.value = FULL_TEXT;
    typingDone.value = true;
  } else {
    document.addEventListener('click', startTypewriter, { once: true });
  }
});

// ── Scroll ──
const postsSectionRef = ref(null);
const scrollToPosts = () => {
  postsSectionRef.value?.scrollIntoView({ behavior: 'smooth' });
};

// ── Posts ──
const allPosts = ref([]);
const filtered = ref([]);
const loading = ref(true);
const searchQ = ref('');
const pf = ref('all');
const rf = ref('all');
const so = ref('newest');
const { calculateStats } = useStats();
const st = reactive({ total: 0, read: 0, unread: 0, weeklyRead: 0, monthlyNotes: 0, consecutiveDays: 0, readRate: 0 });

const reloadPosts = async () => {
  loading.value = true;
  try {
    allPosts.value = await postDB.getAll();
    applyFilters();
    Object.assign(st, await calculateStats());
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  let p = allPosts.value;
  if (pf.value !== 'all') p = p.filter(x => x.platform === pf.value);
  if (rf.value === 'read') p = p.filter(x => x.isRead);
  else if (rf.value === 'unread') p = p.filter(x => !x.isRead);
  if (searchQ.value.trim()) {
    const kw = searchQ.value.toLowerCase();
    p = p.filter(x => (x.title||'').toLowerCase().includes(kw) || (x.tags||[]).some(t => t.toLowerCase().includes(kw)));
  }
  p = [...p].sort((a, b) => so.value === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  filtered.value = p;
};
const doSearch = () => { applyFilters(); };

onMounted(async () => { await reloadPosts(); });

// ── Add Post Modal ──
const showAdd = ref(false);
const showTagMgmt = ref(false);
const form = reactive({ url: '', title: '', author: '', thumb: '', tags: [], platform: 'other', customPlatform: '' });
const presetTags = ref([]);
const newPreset = ref('');
const customTag = ref('');
const isSubmitting = ref(false);

const openAddPost = async () => {
  showAdd.value = true;
  form.url = ''; form.title = ''; form.author = ''; form.thumb = ''; form.tags = []; form.platform = 'other'; form.customPlatform = '';
  const s = await settingsDB.get(); presetTags.value = s.presetTags || [];
};
const closeAddPost = () => { showAdd.value = false; showTagMgmt.value = false; };
const addPreset = async () => {
  const t = newPreset.value.trim(); if (!t || presetTags.value.includes(t)) return;
  presetTags.value.push(t); await settingsDB.update({ presetTags: presetTags.value }); newPreset.value = '';
};
const delPreset = async (i) => {
  if (!confirm(`Delete preset tag?`)) return;
  presetTags.value.splice(i, 1); await settingsDB.update({ presetTags: presetTags.value });
};
const addCustom = () => {
  const t = customTag.value.trim(); if (!t || form.tags.includes(t)) return;
  form.tags.push(t); customTag.value = '';
};
const removeTag = (tag) => { const i = form.tags.indexOf(tag); if (i !== -1) form.tags.splice(i, 1); };

const autoFill = () => {
  let url = form.url.trim();
  if (!url) { error('请先粘贴链接'); return; }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  form.url = url;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host.includes('xiaohongshu')) { form.platform = 'xiaohongshu'; form.author = '小红书'; }
    else if (host.includes('youtube.com') || host.includes('youtu.be')) { form.platform = 'youtube'; form.author = 'YouTube'; }
    else if (host.includes('x.com') || host.includes('twitter.com')) { form.platform = 'x'; form.author = 'X'; }
    else { form.platform = 'other'; form.author = host; }
    if (!form.title.trim()) {
      const segments = u.pathname.split('/').filter(Boolean);
      const last = decodeURIComponent(segments[segments.length - 1] || '').replace(/[-_]+/g, ' ');
      form.title = last || host;
    }
    success('已根据链接自动填充');
  } catch {
    error('链接格式不正确,请检查后重试');
  }
};

const submitPost = async () => {
  isSubmitting.value = true;
  try {
    let plat = form.platform;
    if (plat === '__custom__') plat = form.customPlatform.trim() || 'Other';
    await postDB.add({
      url: String(form.url), title: String(form.title), author: String(form.author || ''),
      thumbnail: String(form.thumb || ''), tags: form.tags.map(String), platform: String(plat)
    });
    closeAddPost();
    success('收藏成功');
    await reloadPosts();
  } catch (e) { error('保存失败:' + e.message); }
  finally { isSubmitting.value = false; }
};

// ── Settings Modal ──
const showSettings = ref(false);
const fileInput = ref(null);

const openSettings = async () => {
  showSettings.value = true;
  Object.assign(st, await calculateStats());
};
const closeSettings = () => { showSettings.value = false; };

const exportData = async () => {
  try {
    const posts = await postDB.getAll();
    const skills = await skillsDB.getAll();
    const settings = await db.settings.get('main');
    const statsData = await db.stats.get('main');
    const data = { version: '1.0', exportDate: new Date().toISOString(), posts, skills, settings, stats: statsData };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `kb-backup-${Date.now()}.json`; a.click();
    success('已导出数据');
  } catch (e) { error('导出失败,请重试'); }
};
const importData = async (ev) => {
  const file = ev.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data.posts) { error('备份文件无效'); return; }
    if (!confirm('Import will overwrite all data. Continue?')) return;
    await db.posts.clear(); await db.skills.clear(); await db.settings.clear(); await db.stats.clear();
    if (data.posts.length) await db.posts.bulkAdd(data.posts);
    if (data.skills && data.skills.length) await db.skills.bulkAdd(data.skills);
    if (data.settings) await db.settings.put(data.settings);
    if (data.stats) await db.stats.put(data.stats);
    success('导入成功'); await reloadPosts();
  } catch (e) { error('导入失败,请检查文件格式'); }
  finally { ev.target.value = ''; }
};
const clearAll = async () => {
  if (!confirm('Clear all data? This cannot be undone!')) return;
  if (!confirm('Are you sure?')) return;
  await db.posts.clear(); await db.skills.clear(); await db.settings.clear(); await db.stats.clear();
  success('数据已清空'); await reloadPosts();
};

// 从 Skills 页跳转并携带操作意图(修复导航语义)
// 处理完动作后清除 query，避免刷新或重新进入页面时弹窗自动弹出
watch(() => route.query.action, async (action) => {
  if (action === 'addpost') await openAddPost();
  else if (action === 'settings') await openSettings();
  if (action) router.replace({ query: {} });
}, { immediate: true });

// ── Post Detail Modal ──
const showDetail = ref(false);
const detailPost = ref(null);
const openDetail = (post) => { detailPost.value = post; showDetail.value = true; };
const closeDetail = () => { showDetail.value = false; detailPost.value = null; };
const onDetailUpdate = async () => { await reloadPosts(); };
const onDeleted = (id) => {
  const deleted = allPosts.value.find(p => p.id === id);
  allPosts.value = allPosts.value.filter(p => p.id !== id);
  filtered.value = filtered.value.filter(p => p.id !== id);
  if (deleted) {
    st.total = Math.max(0, st.total - 1);
    if (deleted.isRead) st.read = Math.max(0, st.read - 1);
    else st.unread = Math.max(0, st.unread - 1);
    st.readRate = st.total > 0 ? Math.round((st.read / st.total) * 100) : 0;
  }
};
</script>

<style scoped>
/* ── Layout ── */
.app-root { position: relative; min-height: 100dvh; }

/* ── Navbar ── */
.navbar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 50;
  padding: 14px 20px;
}
@media (min-width: 640px) { .navbar { padding: 18px 32px; } }
.nav-inner { display: flex; justify-content: space-between; align-items: center; }

.logo-link { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.logo-asterisk { font-size: 25px; letter-spacing: -0.02em; user-select: none; line-height: 1; color: var(--accent); }
@media (min-width: 640px) { .logo-asterisk { font-size: 30px; } }
.logo-text { font-family: var(--font-heading); font-size: 21px; letter-spacing: -0.02em; }
@media (min-width: 640px) { .logo-text { font-size: 26px; } }

.desk-links { display: none; gap: 30px; align-items: center; }
@media (min-width: 768px) { .desk-links { display: flex; } }
.nav-btn, .nav-link-btn {
  position: relative; font-size: 20px; color: var(--ink); background: none; border: none;
  text-decoration: none; cursor: pointer; padding: 4px 2px;
  transition: color 0.2s; font-family: var(--font-body);
}
.nav-btn::after, .nav-link-btn::after {
  content: ''; position: absolute; left: 0; right: 100%; bottom: 0; height: 2px;
  background: var(--accent); transition: right 0.25s ease;
}
.nav-btn:hover::after, .nav-link-btn:hover::after,
.nav-link-btn.router-link-active::after { right: 0; }
.nav-btn:hover, .nav-link-btn:hover,
.nav-link-btn.router-link-active { color: var(--accent); }

.hamburger { display: flex; flex-direction: column; align-items: center; gap: 5px; background: none; border: none; cursor: pointer; padding: 0; }
@media (min-width: 768px) { .hamburger { display: none; } }
.h-bar { display: block; width: 24px; height: 2px; background: var(--ink); transition: all 0.3s; }
.h1-open { transform: rotate(45deg) translateY(7px); }
.h2-open { opacity: 0; }
.h3-open { transform: rotate(-45deg) translateY(-7px); }

.mob-overlay {
  position: fixed; inset: 0; z-index: 49; background: rgba(251,249,243,0.96);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  display: flex; flex-direction: column;
  justify-content: center; align-items: flex-start; padding-left: 32px; gap: 32px;
  opacity: 0; pointer-events: none; transition: opacity 0.3s;
}
.mob-show { opacity: 1; pointer-events: auto; }
.mob-links { display: flex; flex-direction: column; gap: 32px; }
.mob-link {
  font-size: 32px; font-weight: 500; color: var(--ink); background: none; border: none;
  cursor: pointer; text-align: left; font-family: var(--font-body); text-decoration: none;
}
.mob-link:hover { color: var(--accent); }

/* ── Hero Section ── */
.hero-section {
  position: relative; z-index: 1; height: 100dvh;
  display: flex; flex-direction: column;
  justify-content: flex-end; padding: 0 20px 48px;
  overflow: hidden; pointer-events: none;
}
@media (min-width: 768px) {
  .hero-section { justify-content: center; padding: 0 40px; }
}
.hero-inner { max-width: 576px; pointer-events: auto; }

.blur-label {
  pointer-events: none; user-select: none; margin-bottom: 24px;
  font-size: clamp(18px, 4vw, 26px); line-height: 1.3;
  color: var(--ink); filter: blur(2px);
}

.type-wrap {
  color: var(--ink); margin-bottom: 24px;
  font-size: clamp(18px, 4vw, 26px); line-height: 1.35;
  min-height: 54px;
}
.cursor {
  display: inline-block; width: 2px; height: 1.1em; background: var(--ink);
  vertical-align: middle; margin-left: 2px;
  animation: blink 1s step-end infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; } 50% { opacity: 0; }
}

.scroll-arrow {
  position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
  z-index: 10; cursor: pointer; color: var(--ink); background: none; border: none;
  animation: bounce 2s infinite; opacity: 0.6; transition: opacity 0.2s;
  pointer-events: auto;
}
.scroll-arrow:hover { opacity: 1; }
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
  40% { transform: translateX(-50%) translateY(-8px); }
  60% { transform: translateX(-50%) translateY(-4px); }
}

/* ── Posts Section ── */
.posts-section {
  position: relative; z-index: 3;
  background: rgba(251, 249, 243, 0.72);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  min-height: 100dvh; padding: 32px 20px 64px;
  font-family: var(--font-body);
}
@media (min-width: 768px) { .posts-section { padding: 80px 32px 64px; } }

.posts-toolbar {
  display: flex; flex-wrap: wrap; gap: 10px; max-width: 720px; margin: 0 auto 36px;
}
.toolbar-search { position: relative; flex: 1; min-width: 200px; }
.toolbar-search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  color: var(--ink-faint); pointer-events: none;
}
.toolbar-input {
  width: 100%; padding: 10px 14px 10px 34px; border: 1px solid var(--line);
  border-radius: 10px; font-size: 14px; background: var(--surface); outline: none;
  font-family: var(--font-body);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.toolbar-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(164, 94, 28, 0.12); }
.toolbar-select {
  padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px;
  font-size: 13px; background: var(--surface); outline: none; cursor: pointer;
  font-family: var(--font-body); color: var(--ink-soft);
  transition: border-color 0.2s;
}
.toolbar-select:focus { border-color: var(--accent); }

.empty-state { text-align: center; padding: 72px 20px; max-width: 420px; margin: 0 auto; }
.empty-icon {
  width: 72px; height: 72px; margin: 0 auto 20px; display: flex; align-items: center;
  justify-content: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent);
}
.empty-title { font-family: var(--font-heading); font-size: 20px; font-weight: 600; color: var(--ink); margin-bottom: 8px; }
.empty-text { color: var(--ink-faint); font-size: 14px; line-height: 1.7; margin-bottom: 24px; }
.empty-btn {
  padding: 12px 28px; background: var(--ink); color: #fff; border: none;
  border-radius: 12px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: var(--font-body);
  transition: transform 0.2s, background 0.2s, box-shadow 0.2s;
}
.empty-btn:hover { background: var(--accent-deep); box-shadow: var(--shadow-lift); transform: translateY(-1px); }
.empty-btn:active { transform: scale(0.97); }

.post-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px; max-width: 1200px; margin: 0 auto;
}

.skeleton-card {
  border-radius: var(--radius-lg); overflow: hidden;
  background: var(--surface); box-shadow: var(--shadow-card);
}
.skeleton-thumb { height: 160px; border-radius: 0; }
.skeleton-card-body { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.skeleton-line { height: 12px; }

/* ── PostCard 入场动画 ── */
.post-grid :deep(.post-card-wrapper) {
  animation: card-in 0.45s ease both;
}

/* ── Modal Common ── */
.modal-mask {
  position: fixed; inset: 0; z-index: 100;
  background: rgba(23, 21, 15, 0.45);
  backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.modal-box {
  background: var(--surface); border-radius: var(--radius-xl); width: 100%; overflow-y: auto;
  max-height: 85dvh; border: 1px solid var(--line); box-shadow: var(--shadow-modal);
}
.modal-addpost { max-width: 540px; padding: 32px; }
.modal-tag { max-width: 440px; padding: 32px; }
.modal-settings { max-width: 560px; padding: 32px; }

.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.modal-title { font-size: 22px; font-weight: 600; font-family: var(--font-heading); letter-spacing: -0.01em; }
.modal-x {
  width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
  border-radius: 50%; border: none; background: none; cursor: pointer; color: var(--ink-faint);
  transition: background 0.2s, color 0.2s;
}
.modal-x:hover { background: var(--surface-soft); color: var(--ink); }

/* ── Add Post Form ── */
.add-form { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 500; color: var(--ink-soft); }
.form-input, .form-select {
  padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px;
  font-size: 14px; outline: none; font-family: var(--font-body); background: var(--surface);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-input:focus, .form-select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(164, 94, 28, 0.10); }
.thumb-preview { width: 100px; height: 100px; object-fit: cover; border-radius: 12px; margin-top: 6px; }

.tag-checkboxes { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-cb { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; font-size: 14px; }
.cb-input { width: 16px; height: 16px; accent-color: var(--accent); }
.tag-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px;
  background: var(--accent-soft); color: var(--accent-deep); border-radius: 8px; font-size: 13px;
}
.pill-x { background: none; border: none; cursor: pointer; font-size: 16px; color: var(--ink-faint); line-height: 1; padding: 0; }
.pill-x:hover { color: var(--ink); }

.tag-list { display: flex; flex-direction: column; gap: 4px; }
.tag-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: var(--surface-soft); border: 1px solid var(--line); border-radius: 10px; font-size: 14px; }
.del-btn { background: none; border: none; color: var(--danger); cursor: pointer; font-size: 12px; }
.del-btn:hover { text-decoration: underline; }
.label-sm { font-size: 13px; font-weight: 500; color: var(--ink-soft); margin-bottom: 6px; }

.form-actions { display: flex; gap: 12px; margin-top: 8px; justify-content: flex-end; }
.btn-pri {
  padding: 11px 22px; background: var(--ink); color: #fff; border: none; border-radius: 12px;
  font-size: 14px; font-weight: 500; cursor: pointer; font-family: var(--font-body);
  transition: transform 0.2s, background 0.2s, box-shadow 0.2s;
}
.btn-pri:hover { background: var(--accent-deep); box-shadow: var(--shadow-lift); }
.btn-pri:active { transform: scale(0.97); }
.btn-sec {
  padding: 11px 22px; background: var(--surface); color: var(--ink-soft); border: 1px solid var(--line); border-radius: 12px;
  font-size: 14px; cursor: pointer; font-family: var(--font-body);
  transition: transform 0.2s, background 0.2s, border-color 0.2s;
}
.btn-sec:hover { background: var(--surface-soft); border-color: var(--line-strong); }
.btn-sec:active { transform: scale(0.97); }
.btn-link {
  background: none; border: none; color: var(--accent); text-decoration: underline; text-underline-offset: 2px;
  font-size: 13px; cursor: pointer; font-family: var(--font-body);
}
.btn-ghost {
  padding: 10px 16px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px;
  font-size: 13px; cursor: pointer; white-space: nowrap; font-family: var(--font-body);
  transition: transform 0.2s, background 0.2s, border-color 0.2s;
}
.btn-ghost:hover { background: var(--surface-soft); border-color: var(--line-strong); }
.btn-ghost:active { transform: scale(0.97); }
.btn-del {
  padding: 11px 22px; background: var(--surface); color: var(--danger); border: 1px solid var(--danger-soft); border-radius: 12px;
  font-size: 14px; cursor: pointer; font-family: var(--font-body);
  transition: transform 0.2s, background 0.2s;
}
.btn-del:hover { background: var(--danger-soft); }
.btn-del:active { transform: scale(0.97); }

/* ── Stats ── */
.stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
.stat-cell { text-align: center; padding: 14px 10px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); transition: box-shadow 0.2s, transform 0.2s; }
.stat-cell:hover { box-shadow: var(--shadow-card); transform: translateY(-1px); }
.stat-num { display: block; font-size: 28px; font-weight: 600; font-family: var(--font-heading); font-variant-numeric: tabular-nums; }
.stat-label { font-size: 12px; color: var(--ink-faint); margin-top: 4px; }
.amber { color: var(--accent); }
.green { color: var(--success); }

.readrate-bar { padding: 16px; background: var(--surface-soft); border-radius: 14px; }
.amber-txt { color: var(--accent); }
.bar-track { width: 100%; height: 8px; background: var(--line); border-radius: 4px; margin-top: 6px; overflow: hidden; }
.bar-fill { height: 100%; background: linear-gradient(90deg, var(--accent-deep), var(--accent)); border-radius: 4px; transition: width 0.5s; }
</style>

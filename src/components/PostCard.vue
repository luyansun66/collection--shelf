<template>
  <div class="post-card-wrapper" ref="wrapperRef">
    <!-- 滑动背景层 -->
    <div
      class="swipe-background"
      :class="{
        'swipe-read': swipeDirection === 'left',
        'swipe-unread': swipeDirection === 'right'
      }"
      :style="{ opacity: swipeOpacity }"
    >
      <span v-if="swipeDirection === 'left'" class="swipe-label swipe-label-read">✓ 已读</span>
      <span v-if="swipeDirection === 'right'" class="swipe-label swipe-label-unread">○ 未读</span>
    </div>

    <!-- 帖子卡片 -->
    <div
      ref="cardRef"
      class="post-card"
      :class="{ 'is-read': post.isRead }"
      :style="swiping ? { transform: `translateX(${translateX}px)` } : null"
      @click="handleClick"
      @keydown.enter="handleClick"
      tabindex="0"
      role="button"
      :aria-label="post.title || '未命名'"
    >
      <!-- 缩略图 -->
      <div class="post-thumbnail">
        <img
          v-if="post.thumbnail"
          :src="post.thumbnail"
          :alt="post.title"
          class="w-full h-full object-cover"
        />
        <div v-else class="thumb-fallback">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </div>

        <!-- 平台标识 -->
        <div class="platform-badge" :title="platformName">
          <svg v-if="post.platform === 'xiaohongshu'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <svg v-else-if="post.platform === 'youtube'" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          <svg v-else-if="post.platform === 'x'" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <span v-if="isCustomPlatform" class="platform-custom-label">{{ platformName }}</span>
        </div>

        <!-- 未读角标 -->
        <div v-if="!post.isRead" class="unread-dot">未读</div>
      </div>

      <!-- 卡片内容 -->
      <div class="post-content">
        <h3 class="post-title">{{ post.title || '未命名' }}</h3>

        <!-- 收藏时间 -->
        <div class="post-meta">
          <span class="text-xs text-gray-400">{{ formatDate(post.createdAt) }}</span>
        </div>

        <!-- 标签 -->
        <div v-if="post.tags && post.tags.length > 0" class="post-tags">
          <span v-for="tag in post.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>

        <!-- 已读/未读标识 -->
        <div v-if="post.isRead" class="status-badge status-read">✓ 已读</div>
        <div v-else class="status-badge status-unread">○ 未读</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import Hammer from 'hammerjs';
import { useSound } from '../composables/useSound';
import { postDB } from '../db';

const props = defineProps({
  post: { type: Object, required: true }
});
const emit = defineEmits(['update', 'click']);

const wrapperRef = ref(null);
const cardRef = ref(null);
const translateX = ref(0);
const swipeDirection = ref(null);
const swipeOpacity = ref(0);
const swiping = computed(() => translateX.value !== 0);

const { playWhooshSound } = useSound();

const platformName = computed(() => {
  const known = { xiaohongshu: '小红书', youtube: 'YouTube', x: 'X', other: '其他' };
  return known[props.post.platform] || props.post.platform;
});
const isCustomPlatform = computed(() => {
  return !['xiaohongshu', 'youtube', 'x', 'other'].includes(props.post.platform);
});

const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return '今天 · ' + date.toLocaleDateString('zh-CN');
  if (days === 1) return '昨天 · ' + date.toLocaleDateString('zh-CN');
  if (days < 7) return `${days}天前 · ` + date.toLocaleDateString('zh-CN');
  return date.toLocaleDateString('zh-CN');
};

const handleClick = () => emit('click', props.post);

let hammer = null;

onMounted(() => {
  if (!cardRef.value) return;
  hammer = new Hammer(cardRef.value);
  hammer.get('pan').set({ direction: Hammer.DIRECTION_HORIZONTAL });

  hammer.on('pan', (event) => {
    translateX.value = event.deltaX;
    if (event.deltaX > 0) {
      swipeDirection.value = 'left';
      swipeOpacity.value = Math.min(Math.abs(event.deltaX) / 100, 1);
    } else {
      swipeDirection.value = 'right';
      swipeOpacity.value = Math.min(Math.abs(event.deltaX) / 100, 1);
    }
  });

  hammer.on('panend', async (event) => {
    if (Math.abs(event.deltaX) > 80) {
      if (event.deltaX > 0) await markAsRead();
      else await markAsUnread();
    }
    translateX.value = 0;
    swipeDirection.value = null;
    swipeOpacity.value = 0;
  });
});

onUnmounted(() => { if (hammer) hammer.destroy(); });

const markAsRead = async () => {
  if (props.post.isRead) return;
  await postDB.markAsRead(props.post.id);
  playWhooshSound();
  emit('update');
};

const markAsUnread = async () => {
  if (!props.post.isRead) return;
  await postDB.markAsUnread(props.post.id);
  emit('update');
};
</script>

<style scoped>
.post-card-wrapper { position: relative; border-radius: var(--radius-lg); overflow: hidden; }

.swipe-background {
  position: absolute; inset: 0; display: flex; align-items: center;
  justify-content: center; transition: opacity 0.2s; border-radius: var(--radius-lg);
}
.swipe-background.swipe-read { background: linear-gradient(90deg, var(--success), #3BA37E); }
.swipe-background.swipe-unread { background: linear-gradient(90deg, var(--accent), var(--accent-deep)); }
.swipe-label { font-size: 1.25rem; font-weight: bold; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.1); }

.post-card {
  position: relative; background: var(--surface); border-radius: var(--radius-lg); overflow: hidden;
  cursor: pointer; transition: transform 0.25s ease, box-shadow 0.25s ease;
  border: 1px solid var(--line);
  height: 315px; display: flex; flex-direction: column;
  box-shadow: var(--shadow-card);
}
.post-card:hover { box-shadow: var(--shadow-lift); transform: translateY(-4px); }
.post-card:active { transform: translateY(-2px) scale(0.99); }
.post-card.is-read { opacity: 0.7; }

.post-thumbnail { position: relative; width: 100%; height: 160px; background: var(--surface-soft); flex-shrink: 0; overflow: hidden; }
.post-thumbnail img { transition: transform 0.5s ease; }
.post-card:hover .post-thumbnail img { transform: scale(1.06); }
.post-thumbnail::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(180deg, rgba(23, 21, 15, 0) 55%, rgba(23, 21, 15, 0.18) 100%);
}
.thumb-fallback {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  color: var(--ink-faint);
}

.platform-badge {
  position: absolute; top: 10px; right: 10px; min-width: 30px; height: 30px;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  border-radius: 10px;
  display: flex; align-items: center; gap: 4px;
  padding: 0 9px; box-shadow: 0 2px 8px rgba(23, 21, 15, 0.12);
  color: var(--ink-soft);
}
.platform-custom-label {
  font-size: 0.68rem; font-weight: 600;
  max-width: 60px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.unread-dot {
  position: absolute; top: 10px; left: 10px;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; background: rgba(255,255,255,0.92);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  color: var(--accent-deep); border-radius: 8px;
  font-size: 0.68rem; font-weight: 600;
}
.unread-dot::before {
  content: ''; width: 6px; height: 6px; border-radius: 50%;
  background: var(--accent); box-shadow: 0 0 0 3px rgba(164, 94, 28, 0.18);
}

.post-content { padding: 14px; flex: 1; display: flex; flex-direction: column; overflow: hidden; }

.post-title {
  font-family: var(--font-heading);
  font-size: 1rem; font-weight: 600; color: var(--ink); margin: 0 0 6px 0;
  letter-spacing: -0.01em;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden; line-height: 1.45;
  min-height: calc(2 * 1.45 * 1rem); flex-shrink: 0;
}

.post-meta { margin-bottom: 8px; flex-shrink: 0; color: var(--ink-faint); }

.post-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; max-height: 24px; overflow: hidden; flex-shrink: 0; }
.tag {
  display: inline-block; padding: 2px 9px; background: var(--accent-soft);
  color: var(--accent-deep); border-radius: 7px; font-size: 0.7rem; font-weight: 500;
  white-space: nowrap;
}

.status-badge {
  display: inline-block; padding: 3px 10px; border-radius: 6px;
  font-size: 0.72rem; font-weight: 600; align-self: flex-start; margin-top: auto;
}
.status-read { background: var(--success-soft); color: var(--success); }
.status-unread { background: var(--accent-soft); color: var(--accent-deep); border: 1px solid rgba(164, 94, 28, 0.22); }
</style>

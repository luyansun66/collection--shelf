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
      :style="{ transform: `translateX(${translateX}px)` }"
      @click="handleClick"
    >
      <!-- 缩略图 -->
      <div class="post-thumbnail">
        <img
          v-if="post.thumbnail"
          :src="post.thumbnail"
          :alt="post.title"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full bg-gray-200 flex items-center justify-center">
          <span class="text-gray-400 text-4xl">📝</span>
        </div>

        <!-- 平台标识 -->
        <div class="platform-badge" :title="platformName">
          <span class="platform-emoji">{{ platformEmoji }}</span>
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

const { playWhooshSound } = useSound();

const platformEmoji = computed(() => {
  const known = { xiaohongshu: '📕', youtube: '▶️', x: '𝕏', other: '🔗' };
  return known[props.post.platform] || '🔗';
});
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
.post-card-wrapper { position: relative; border-radius: 12px; overflow: hidden; }

.swipe-background {
  position: absolute; inset: 0; display: flex; align-items: center;
  justify-content: center; transition: opacity 0.2s; border-radius: 12px;
}
.swipe-background.swipe-read { background: linear-gradient(to right, #10b981, #34d399); }
.swipe-background.swipe-unread { background: linear-gradient(to right, #D97706, #B45309); }
.swipe-label { font-size: 1.25rem; font-weight: bold; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.1); }

.post-card {
  position: relative; background: white; border-radius: 12px; overflow: hidden;
  cursor: pointer; transition: transform 0.3s, box-shadow 0.3s;
  border: 1px solid #E5E5E5;
  height: 310px; display: flex; flex-direction: column;
}
.post-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.post-card.is-read { opacity: 0.75; }

.post-thumbnail { position: relative; width: 100%; height: 160px; background: #f3f4f6; flex-shrink: 0; }

.platform-badge {
  position: absolute; top: 8px; right: 8px; min-width: 32px; height: 32px;
  background: rgba(255,255,255,0.95); border-radius: 8px;
  display: flex; align-items: center; gap: 4px;
  padding: 0 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.platform-emoji { font-size: 1.125rem; line-height: 1; }
.platform-custom-label {
  font-size: 0.7rem; font-weight: 600; color: #6b7280;
  max-width: 60px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.unread-dot {
  position: absolute; top: 8px; left: 8px; padding: 3px 8px;
  background: #D97706; color: white; border-radius: 6px;
  font-size: 0.7rem; font-weight: 600;
}

.post-content { padding: 12px; flex: 1; display: flex; flex-direction: column; overflow: hidden; }

.post-title {
  font-family: var(--font-body);
  font-size: 0.9375rem; font-weight: 600; color: #1A1A1A; margin: 0 0 4px 0;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden; line-height: 1.4;
  min-height: calc(2 * 1.4 * 0.9375rem); flex-shrink: 0;
}

.post-meta { margin-bottom: 6px; flex-shrink: 0; }

.post-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; max-height: 24px; overflow: hidden; flex-shrink: 0; }
.tag {
  display: inline-block; padding: 2px 8px; background: #FFFBEB;
  color: #B45309; border-radius: 6px; font-size: 0.7rem; font-weight: 500;
  white-space: nowrap;
}

.status-badge {
  display: inline-block; padding: 3px 10px; border-radius: 6px;
  font-size: 0.72rem; font-weight: 600; align-self: flex-start;
}
.status-read { background: #d1fae5; color: #065f46; }
.status-unread { background: #FFFBEB; color: #B45309; border: 1px solid #FDE68A; }
</style>

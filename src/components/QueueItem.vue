<script setup>
import { PhPlay, PhArrowClockwise, PhBookOpen } from '@phosphor-icons/vue';
import { useUI } from '../composables/useUI';
import { platformLabel, formatDate } from '../utils/format';
import { INTENT_LABEL } from '../db';

const props = defineProps({
  post: { type: Object, required: true },
  mode: { type: String, default: 'queue' } // 'queue' | 'review'
});

const ui = useUI();

const intentLabel = (intent) => INTENT_LABEL[intent] || '想读';
const statusLabel = {
  queued: '待读',
  reading: '在读',
  digested: '已消化',
  archived: '已归档'
};
</script>

<template>
  <article class="queue-shell">
    <div class="queue-card" @click="ui.openDetail(post)">
      <div class="queue-thumb">
        <img v-if="post.thumbnail" :src="post.thumbnail" :alt="post.title" loading="lazy" />
        <div v-else class="queue-thumb-fallback">
          <PhBookOpen :size="26" weight="thin" />
        </div>
      </div>

      <div class="queue-body">
        <div class="queue-meta">
          <span class="queue-platform">{{ platformLabel(post.platform) }}</span>
          <span class="queue-date">{{ formatDate(post.createdAt) }}</span>
          <span class="chip chip-intent-want-read" :class="{
            'chip-intent-reference': post.intent === 'reference',
            'chip-intent-material': post.intent === 'material'
          }">{{ intentLabel(post.intent) }}</span>
        </div>

        <h3 class="queue-title">{{ post.title || '未命名' }}</h3>

        <p v-if="mode === 'review' && post.digest" class="queue-digest">{{ post.digest }}</p>

        <div class="queue-foot">
          <span v-if="mode === 'review'" class="chip chip-status-digested">已消化 · 第 {{ post.reviewCount + 1 || 1 }} 次复习</span>
          <span v-else class="chip" :class="post.status === 'reading' ? 'chip-status-reading' : 'chip-status-queued'">
            {{ statusLabel[post.status] || '待读' }}
          </span>
          <button
            class="btn btn-ink btn-sm queue-action"
            @click.stop="ui.openDetail(post)"
          >
            <PhArrowClockwise v-if="mode === 'review'" :size="14" weight="bold" />
            <PhPlay v-else :size="14" weight="bold" />
            {{ mode === 'review' ? '去复习' : (post.status === 'reading' ? '继续阅读' : '开始阅读') }}
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.queue-shell {
  padding: 6px;
  border-radius: calc(var(--radius-card) + 8px);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  border: none;
}
.queue-card {
  display: flex;
  gap: 16px;
  padding: 14px;
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card), var(--shadow-inset);
  cursor: pointer;
  transition: transform var(--duration-base) var(--ease-out-expo), box-shadow var(--duration-base) var(--ease-out-expo);
}
.queue-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lift);
}
.queue-card:active { transform: scale(0.99); }

.queue-thumb {
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  border-radius: 14px;
  overflow: hidden;
  background: var(--surface-soft);
}
.queue-thumb img { width: 100%; height: 100%; object-fit: cover; }
.queue-thumb-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ink-soft);
  background: linear-gradient(135deg, var(--surface-soft), var(--bg-soft));
}

.queue-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.queue-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.queue-platform { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); }
.queue-date { font-size: 12px; color: var(--ink-faint); }

.queue-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.45;
  text-wrap: balance;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.queue-digest {
  margin: 0;
  font-size: 13px;
  color: var(--accent-deep);
  background: var(--accent-soft);
  border-radius: 12px;
  padding: 8px 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.queue-foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.queue-action { gap: 6px; }

@media (max-width: 480px) {
  .queue-thumb { width: 84px; height: 84px; }
  .queue-card { gap: 12px; padding: 12px; }
}
</style>

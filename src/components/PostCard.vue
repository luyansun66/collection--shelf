<script setup>
import { PhBookOpen } from '@phosphor-icons/vue';
import { useUI } from '../composables/useUI';
import { platformLabel, formatDate } from '../utils/format';
import { INTENT_LABEL } from '../db';

const props = defineProps({
  post: { type: Object, required: true }
});

const ui = useUI();

const intentLabel = (intent) => INTENT_LABEL[intent] || '想读';
const statusLabel = {
  queued: '待读',
  reading: '在读',
  digested: '已消化',
  archived: '已归档'
};
const statusClass = {
  queued: 'chip-status-queued',
  reading: 'chip-status-reading',
  digested: 'chip-status-digested',
  archived: 'chip-status-archived'
};
</script>

<template>
  <article class="card-shell" @click="ui.openDetail(post)">
    <div class="card">
      <div class="card-thumb">
        <img v-if="post.thumbnail" :src="post.thumbnail" :alt="post.title" loading="lazy" />
        <div v-else class="card-thumb-fallback">
          <PhBookOpen :size="30" weight="thin" />
        </div>
      </div>

      <div class="card-body">
        <div class="card-meta">
          <span class="card-platform">{{ platformLabel(post.platform) }}</span>
          <span class="card-date">{{ formatDate(post.createdAt) }}</span>
        </div>

        <h3 class="card-title">{{ post.title || '未命名' }}</h3>

        <p v-if="post.digest" class="card-digest">{{ post.digest }}</p>

        <div class="card-tags" v-if="post.tags && post.tags.length">
          <span v-for="tag in post.tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
        </div>

        <div class="card-foot">
          <span
            class="chip"
            :class="{
              'chip-intent-want-read': post.intent === 'want-read' || !post.intent,
              'chip-intent-reference': post.intent === 'reference',
              'chip-intent-material': post.intent === 'material'
            }"
          >{{ intentLabel(post.intent) }}</span>
          <span class="chip" :class="statusClass[post.status] || 'chip-status-queued'">
            {{ statusLabel[post.status] || '待读' }}
          </span>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card-shell {
  padding: 7px;
  border-radius: calc(var(--radius-card) + 9px);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  border: none;
  cursor: pointer;
  transition: transform var(--duration-base) var(--ease-out-expo), box-shadow var(--duration-base) var(--ease-out-expo);
}
.card-shell:hover { transform: translateY(-4px); box-shadow: var(--shadow-lift); }
.card-shell:active { transform: scale(0.98); }

.card {
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card), var(--shadow-inset);
  overflow: hidden;
}

.card-thumb {
  position: relative;
  width: 100%;
  height: 160px;
  background: var(--surface-soft);
  overflow: hidden;
}
.card-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}
.card-shell:hover .card-thumb img { transform: scale(1.05); }
.card-thumb-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ink-soft);
  background: linear-gradient(135deg, var(--surface-soft), var(--bg-soft));
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  flex: 1;
}
.card-meta { display: flex; align-items: center; gap: 8px; }
.card-platform { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); }
.card-date { font-size: 12px; color: var(--ink-faint); }

.card-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.45;
  text-wrap: balance;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.9em;
}

.card-digest {
  margin: 0;
  font-size: 12.5px;
  color: var(--accent-deep);
  background: var(--accent-soft);
  border-radius: 10px;
  padding: 7px 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags { display: flex; flex-wrap: wrap; gap: 6px; }

.card-foot {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>

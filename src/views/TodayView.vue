<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { PhPlus, PhArrowRight, PhHourglass } from '@phosphor-icons/vue';
import QueueItem from '../components/QueueItem.vue';
import { postDB } from '../db';
import { useStats } from '../composables/useStats';
import { useUI } from '../composables/useUI';

const ui = useUI();
const { calculateStats } = useStats();

const loading = ref(true);
const queue = ref([]);
const reviews = ref([]);
const queueTotal = ref(0);
const stats = ref({ weeklyDigested: 0, consecutiveDays: 0, total: 0, queued: 0 });

const load = async () => {
  loading.value = true;
  try {
    const [q, r, all, s] = await Promise.all([
      postDB.todayQueue(5),
      postDB.dueReviews(),
      postDB.getAll(),
      calculateStats()
    ]);
    queue.value = q;
    reviews.value = r;
    queueTotal.value = all.filter((p) => p.status === 'queued').length;
    stats.value = s;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  load();
  window.addEventListener('kb:data-changed', load);
});
onBeforeUnmount(() => {
  window.removeEventListener('kb:data-changed', load);
});
</script>

<template>
  <div class="today-page">
    <!-- 顶部：今天读什么 -->
    <section class="today-hero" v-reveal>
      <h1 class="today-title">Read Today</h1>
      <p class="today-sub">Where saving becomes understanding.</p>
      <div class="today-progress" v-if="!loading">
        <span>本周消化 <strong>{{ stats.weeklyDigested }}</strong> 篇</span>
        <span class="dot" aria-hidden="true"></span>
        <span>连续 <strong>{{ stats.consecutiveDays }}</strong> 天</span>
      </div>
    </section>

    <!-- 加载骨架 -->
    <div v-if="loading" class="today-loading">
      <div class="skeleton today-skeleton"></div>
      <div class="skeleton today-skeleton"></div>
      <div class="skeleton today-skeleton"></div>
    </div>

    <!-- 空状态 -->
    <section v-else-if="queue.length === 0 && reviews.length === 0" class="empty-state" v-reveal>
      <div class="empty-icon">
        <PhHourglass :size="34" weight="thin" />
      </div>
      <h2 class="empty-title">队列是空的</h2>
      <p class="empty-text">把值得回看的帖子存进来，它会自己排队，等你来读。</p>
      <button class="btn btn-primary" style="margin-top: 18px" @click="ui.openSave">
        <PhPlus :size="16" weight="bold" />
        添加第一篇
      </button>
    </section>

    <div v-else class="today-content">
      <!-- 到期复习 -->
      <section v-if="reviews.length" class="today-section" v-reveal>
        <div class="section-head">
          <h2 class="section-title">到期复习</h2>
          <span class="section-note">读过的内容，先看自己的笔记</span>
        </div>
        <div class="queue-list">
          <QueueItem
            v-for="(post, i) in reviews"
            :key="post.id"
            :post="post"
            mode="review"
            :style="{ animationDelay: `${i * 70}ms` }"
          />
        </div>
      </section>

      <!-- 今日队列 -->
      <section class="today-section" v-reveal>
        <div class="section-head">
          <h2 class="section-title">今日队列</h2>
          <router-link to="/library" class="section-link">
            全部内容
            <PhArrowRight :size="14" weight="bold" />
          </router-link>
        </div>

        <div class="queue-list">
          <QueueItem
            v-for="(post, i) in queue"
            :key="post.id"
            :post="post"
            :style="{ animationDelay: `${i * 70}ms` }"
          />
        </div>

        <p v-if="queueTotal > queue.length" class="queue-more">
          队列里还有 {{ queueTotal - queue.length }} 篇，先去
          <router-link to="/library" class="queue-more-link">全部内容</router-link>
          处理旧账。
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.today-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 42px 20px 96px;
}

.today-hero {
  margin-bottom: 60px;
  text-align: center;
}
.today-title {
  margin: 0 0 8px;
  font-size: 43px;
  font-family: 'Space Grotesk', var(--font-heading);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.15;
}
.today-sub {
  margin: 0;
  font-family: 'Space Grotesk', var(--font-body);
  font-weight: 400;
  font-size: 15px;
  color: var(--ink-soft);
}
.today-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 35px auto 0;
  padding: 12px 18px;
  border-radius: var(--radius-pill);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
  width: fit-content;
  font-size: 13.5px;
  color: var(--ink-soft);
}
.today-progress strong { color: var(--accent-deep); font-weight: 700; }
.today-progress .dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--line-strong);
}

.today-content { display: flex; flex-direction: column; gap: 52px; }

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.section-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}
.section-note {
  font-size: 12.5px;
  color: var(--ink-faint);
}
.section-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-deep);
  text-decoration: none;
  transition: gap var(--duration-fast) var(--ease-out-expo);
}
.section-link:hover { gap: 8px; }

.queue-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.queue-list :deep(.queue-shell) {
  animation: queue-in 0.5s var(--ease-out-expo) both;
}
@keyframes queue-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

.queue-more {
  margin: 18px 0 0;
  font-size: 13px;
  color: var(--ink-faint);
}
.queue-more-link {
  color: var(--accent-deep);
  font-weight: 600;
  text-decoration: none;
}

.today-loading {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.today-skeleton { height: 128px; }

/* 空状态：与数据栏间距 60px（去掉全局 96px 上内边距，内容整体上移） */
.today-page .empty-state { padding-top: 0; }

/* 空状态图标：G1 紫蓝上下渐变背景 + 白色描线 */
.today-page .empty-icon {
  background: linear-gradient(180deg, rgba(134, 59, 255, 0.6), rgba(71, 191, 255, 0.6));
  color: #FFFFFF;
}

@media (max-width: 640px) {
  .today-page { padding: 36px 16px 80px; }
  .today-progress { width: 100%; justify-content: space-between; }
}
</style>

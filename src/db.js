import Dexie from 'dexie';

// 创建数据库实例
export const db = new Dexie('CollectionShelfDB');

// 版本 1：基础帖子表
db.version(1).stores({
  posts: '++id, url, platform, title, isRead, createdAt, readAt, *tags',
  tags: '++id, name',
  settings: 'key',
  stats: 'key'
});

// 版本 2：skills 表（v0.1 起不再使用，保留兼容历史数据）
db.version(2).stores({
  skills: '++id, name, category, installed, createdAt'
});

// 版本 3：帖子增加阅读消化字段索引
db.version(3).stores({
  posts: '++id, url, platform, title, isRead, createdAt, readAt, *tags, status, intent, reviewDueAt',
  skills: '++id, name, category, installed, createdAt',
  tags: '++id, name',
  settings: 'key',
  stats: 'key'
});

// 帖子状态机：queued(待读) → reading(在读) → digested(已消化) → archived(归档) / discarded(丢弃)
export const POST_STATUS = {
  QUEUED: 'queued',
  READING: 'reading',
  DIGESTED: 'digested',
  ARCHIVED: 'archived'
};

// 保存时的轻决策用途
export const POST_INTENT = {
  WANT_READ: 'want-read',
  REFERENCE: 'reference',
  MATERIAL: 'material'
};

export const INTENT_LABEL = {
  'want-read': '想读',
  'reference': '参考',
  'material': '素材'
};

// 复习间隔（天）
export const REVIEW_INTERVALS = [7, 30, 90];

// 检查 IndexedDB 是否可用
export function isIndexedDBAvailable() {
  try {
    return !!window.indexedDB;
  } catch (e) {
    return false;
  }
}

// 初始化数据库
export async function initDB() {
  if (!isIndexedDBAvailable()) {
    throw new Error('浏览器不支持 IndexedDB，请使用现代浏览器');
  }
  try {
    await db.open();
    return true;
  } catch (error) {
    console.error('数据库打开失败:', error);
    throw error;
  }
}

// 历史数据补默认值：旧帖子（只有 isRead）迁移到新状态机
export function normalizePost(post) {
  if (!post) return post;
  const p = { ...post };
  if (!p.status) {
    p.status = p.isRead ? POST_STATUS.DIGESTED : POST_STATUS.QUEUED;
  }
  if (!p.intent) p.intent = POST_INTENT.WANT_READ;
  if (p.digest === undefined) p.digest = '';
  if (p.reviewDueAt === undefined) p.reviewDueAt = null;
  if (!p.reviewIntervalDays) p.reviewIntervalDays = 7;
  if (!p.lastReadAt) p.lastReadAt = null;
  if (!p.readCount) p.readCount = 0;
  if (!p.reviewCount) p.reviewCount = 0;
  if (p.digestedAt === undefined) p.digestedAt = null;
  return p;
}

export async function migrateLegacyPosts() {
  const posts = await db.posts.toArray();
  const patches = posts
    .map(normalizePost)
    .filter((p, i) => {
      const old = posts[i];
      return p.status !== old.status || p.intent !== old.intent;
    })
    .map((p) => ({ id: p.id, status: p.status, intent: p.intent }));
  if (patches.length) {
    await db.posts.bulkUpdate(patches);
  }
  return patches.length;
}

// 帖子操作
export const postDB = {
  async add(postData) {
    const data = normalizePost({
      url: postData.url || '',
      platform: postData.platform || 'other',
      title: postData.title || '',
      author: postData.author || '',
      thumbnail: postData.thumbnail || '',
      tags: Array.isArray(postData.tags) ? [...postData.tags].map(String) : [],
      intent: postData.intent || POST_INTENT.WANT_READ,
      status: POST_STATUS.QUEUED,
      isRead: false,
      createdAt: Date.now(),
      readAt: null,
      notes: []
    });
    return await db.posts.add(data);
  },

  async getAll() {
    const posts = await db.posts.toArray();
    return posts.map(normalizePost);
  },

  async getById(id) {
    return normalizePost(await db.posts.get(id));
  },

  async update(id, data) {
    const safe = JSON.parse(JSON.stringify(data));
    await db.posts.update(id, safe);
  },

  async delete(id) {
    await db.posts.delete(id);
  },

  async findByUrl(url) {
    const normalized = String(url || '').replace(/\/$/, '');
    const posts = await db.posts.toArray();
    return posts.find((p) => p.url && p.url.replace(/\/$/, '') === normalized);
  },

  // 开始阅读：queued → reading
  async markReading(id) {
    const post = await this.getById(id);
    if (!post) return;
    await db.posts.update(id, {
      status: POST_STATUS.READING,
      lastReadAt: Date.now(),
      readCount: (post.readCount || 0) + 1
    });
  },

  // 记录一次访问原链接：只更新 lastReadAt，不改变消化状态
  // 若当前还是待读，则顺带流转到"在读"（访问 = 开始读的信号）
  async recordVisit(id) {
    const post = await this.getById(id);
    if (!post) return;
    const patch = {
      lastReadAt: Date.now(),
      readCount: (post.readCount || 0) + 1
    };
    if (post.status === POST_STATUS.QUEUED) patch.status = POST_STATUS.READING;
    await db.posts.update(id, patch);
  },

  // 标记消化：写入一行笔记 + 安排首次复习
  // 注意：必须由用户主动点击"标记消化"，写笔记本身不会触发消化
  async markDigested(id, digest) {
    const post = await this.getById(id);
    if (!post) return;
    await db.posts.update(id, {
      status: POST_STATUS.DIGESTED,
      digest: String(digest || '').trim(),
      isRead: true,
      readAt: Date.now(),
      digestedAt: Date.now(),
      lastReadAt: Date.now(),
      readCount: (post.readCount || 0) + 1,
      reviewDueAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      reviewIntervalDays: 7
    });
  },

  // 完成一次复习：间隔递增（7 → 30 → 90）
  async completeReview(id) {
    const post = await this.getById(id);
    if (!post) return;
    const next = REVIEW_INTERVALS.find((d) => d > (post.reviewIntervalDays || 0)) || 90;
    await db.posts.update(id, {
      reviewCount: (post.reviewCount || 0) + 1,
      reviewIntervalDays: next,
      reviewDueAt: Date.now() + next * 24 * 60 * 60 * 1000,
      lastReadAt: Date.now()
    });
  },

  async archive(id) {
    await db.posts.update(id, { status: POST_STATUS.ARCHIVED });
  },

  async restore(id) {
    const post = await this.getById(id);
    await db.posts.update(id, { status: post.isRead ? POST_STATUS.DIGESTED : POST_STATUS.QUEUED });
  },

  async search(keyword) {
    const posts = await this.getAll();
    const kw = keyword.toLowerCase();
    return posts.filter((post) => {
      const titleMatch = (post.title || '').toLowerCase().includes(kw);
      const tagMatch = (post.tags || []).some((t) => (t || '').toLowerCase().includes(kw));
      const digestMatch = (post.digest || '').toLowerCase().includes(kw);
      const noteMatch = (post.notes || []).some((n) => (n.content || '').toLowerCase().includes(kw));
      return titleMatch || tagMatch || digestMatch || noteMatch;
    });
  },

  async filterByStatus(status) {
    const posts = await this.getAll();
    return posts.filter((p) => p.status === status);
  },

  // 今日队列：按收藏时间从旧到新取 n 条待读
  async todayQueue(limit = 5) {
    const posts = await this.getAll();
    return posts
      .filter((p) => p.status === POST_STATUS.QUEUED)
      .sort((a, b) => a.createdAt - b.createdAt)
      .slice(0, limit);
  },

  // 到期复习：已消化且 reviewDueAt 已到
  async dueReviews() {
    const posts = await this.getAll();
    const now = Date.now();
    return posts
      .filter((p) => p.status === POST_STATUS.DIGESTED && p.reviewDueAt && p.reviewDueAt <= now)
      .sort((a, b) => a.reviewDueAt - b.reviewDueAt);
  }
};

// 标签操作（保留兼容）
export const tagDB = {
  async getAll() {
    return await db.tags.toArray();
  },
  async add(name) {
    return await db.tags.add({ name });
  },
  async delete(id) {
    await db.tags.delete(id);
  },
  async update(id, name) {
    await db.tags.update(id, { name });
  }
};

// 统计数据操作
export const statsDB = {
  async get() {
    const stats = await db.stats.get('main');
    if (!stats) {
      const defaultStats = {
        key: 'main',
        lastVisitDate: new Date().toDateString(),
        consecutiveDays: 1,
        weeklyReadHistory: []
      };
      await db.stats.put(defaultStats);
      return defaultStats;
    }
    return stats;
  },

  async update(data) {
    await db.stats.put({ key: 'main', ...data });
  },

  async updateConsecutiveDays() {
    const stats = await this.get();
    const today = new Date().toDateString();
    const lastVisit = new Date(stats.lastVisitDate).toDateString();
    const diffDays = Math.floor(
      (new Date(today) - new Date(lastVisit)) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) {
      return stats.consecutiveDays;
    } else if (diffDays === 1) {
      stats.consecutiveDays += 1;
    } else {
      stats.consecutiveDays = 1;
    }

    stats.lastVisitDate = today;
    await this.update(stats);
    return stats.consecutiveDays;
  }
};

// 设置操作
export const settingsDB = {
  async get() {
    const settings = await db.settings.get('main');
    if (!settings) {
      const defaultSettings = {
        key: 'main',
        theme: 'system',
        presetTags: ['技术', '设计', '产品', '写作', '学习', '生活'],
        skillPresetTags: ['开发技术', '创意设计', '文档处理', '工作流自动化', '文案写作'],
        queueLimit: 50
      };
      await db.settings.put(defaultSettings);
      return defaultSettings;
    }
    return settings;
  },

  async update(data) {
    await db.settings.put({ key: 'main', ...data });
  }
};

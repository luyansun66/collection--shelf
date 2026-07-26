import Dexie from 'dexie';

// 创建数据库实例
export const db = new Dexie('BookmarkDB');

// 定义数据库版本和 schema
db.version(1).stores({
  posts: '++id, url, platform, title, isRead, createdAt, readAt, *tags',
  tags: '++id, name',
  settings: 'key',
  stats: 'key'
});

// Version 2: add skills table
db.version(2).stores({
  skills: '++id, name, category, installed, createdAt'
});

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
    console.log('数据库连接成功');
    return true;
  } catch (error) {
    console.error('数据库打开失败:', error);
    throw error;
  }
}

// 帖子操作
export const postDB = {
  async add(postData) {
    // 确保所有字段都是可序列化的原始类型
    const data = {
      url: postData.url || '',
      platform: postData.platform || 'other',
      title: postData.title || '',
      author: postData.author || '',
      thumbnail: postData.thumbnail || '',
      tags: Array.isArray(postData.tags) ? [...postData.tags].map(String) : [],
      isRead: false,
      createdAt: Date.now(),
      readAt: null
    };
    const id = await db.posts.add(data);
    return id;
  },

  async getAll() {
    return await db.posts.toArray();
  },

  async getById(id) {
    return await db.posts.get(id);
  },

  async update(id, data) {
    // JSON round-trip strips Vue reactive proxies, making data indexDB-safe
    const safe = JSON.parse(JSON.stringify(data));
    await db.posts.update(id, safe);
  },

  async delete(id) {
    await db.posts.delete(id);
  },

  async markAsRead(id) {
    await db.posts.update(id, {
      isRead: true,
      readAt: Date.now()
    });
  },

  async markAsUnread(id) {
    await db.posts.update(id, {
      isRead: false,
      readAt: null
    });
  },

  async search(keyword) {
    const posts = await db.posts.toArray();
    const kw = keyword.toLowerCase();
    return posts.filter(post => {
      const titleMatch = (post.title || '').toLowerCase().includes(kw);
      const tagMatch = (post.tags || []).some(tag =>
        (tag || '').toLowerCase().includes(kw)
      );
      const noteMatch = (post.notes || []).some(note =>
        (note.content || '').toLowerCase().includes(kw)
      );
      return titleMatch || tagMatch || noteMatch;
    });
  },

  async filterByReadStatus(isRead) {
    return await db.posts.where('isRead').equals(isRead).toArray();
  },

  async filterByPlatform(platform) {
    return await db.posts.where('platform').equals(platform).toArray();
  }
};

// 标签操作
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

// Skills 操作
export const skillsDB = {
  async getAll() {
    return await db.skills.toArray();
  },

  async add(data) {
    const skill = JSON.parse(JSON.stringify({
      name: String(data.name || ''),
      description: String(data.description || ''),
      githubUrl: String(data.githubUrl || ''),
      category: String(data.category || '其他'),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      notes: String(data.notes || ''),
      installed: !!data.installed,
      createdAt: Date.now()
    }));
    return await db.skills.add(skill);
  },

  async update(id, data) {
    const safe = JSON.parse(JSON.stringify(data));
    await db.skills.update(id, safe);
  },

  async delete(id) {
    await db.skills.delete(id);
  },

  async getById(id) {
    return await db.skills.get(id);
  }
};

// 设置操作
export const settingsDB = {
  async get() {
    const settings = await db.settings.get('main');
    if (!settings) {
      const defaultSettings = {
        key: 'main',
        presetTags: ['技术', '设计', '旅游', '美食', '生活', '学习'],
        skillPresetTags: ['开发技术', '创意设计', '文档处理', '工作流自动化', '工程实践', 'AI/ML', '安全审计', '其他']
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

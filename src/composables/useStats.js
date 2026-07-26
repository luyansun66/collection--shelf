import { computed } from 'vue';
import { postDB, statsDB } from '../db';

export function useStats() {
  const calculateStats = async () => {
    const posts = await postDB.getAll();
    const now = new Date();
    const thisWeekStart = getWeekStart(now);
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const stats = await statsDB.get();
    const consecutiveDays = await statsDB.updateConsecutiveDays();

    const total = posts.length;
    const read = posts.filter(p => p.isRead).length;
    const unread = posts.filter(p => !p.isRead).length;

    const weeklyRead = posts.filter(p =>
      p.isRead && p.readAt >= thisWeekStart.getTime()
    ).length;

    const monthlyNotes = posts.reduce((sum, p) =>
      sum + (p.notes || []).filter(n => n.createdAt >= thisMonthStart.getTime()).length,
      0
    );

    const readRate = total > 0 ? Math.round((read / total) * 100) : 0;

    return {
      total,
      read,
      unread,
      weeklyRead,
      monthlyNotes,
      consecutiveDays,
      readRate
    };
  };

  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // 周一为第一天
    return new Date(d.setDate(diff));
  };

  return {
    calculateStats
  };
}

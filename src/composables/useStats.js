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
    const queued = posts.filter((p) => p.status === 'queued').length;
    const digested = posts.filter((p) => p.status === 'digested').length;
    const archived = posts.filter((p) => p.status === 'archived').length;

    const weeklyDigested = posts.filter((p) =>
      p.digestedAt && p.digestedAt >= thisWeekStart.getTime()
    ).length;

    const monthlyNotes = posts.reduce((sum, p) =>
      sum + (p.notes || []).filter((n) => n.createdAt >= thisMonthStart.getTime()).length,
      0
    );

    const readRate = total > 0 ? Math.round((digested / total) * 100) : 0;

    return {
      total,
      queued,
      digested,
      archived,
      weeklyDigested,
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

  return { calculateStats };
}

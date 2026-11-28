import Hobby from '../models/Hobby.js';
import Activity from '../models/Activity.js';
import Goal, { computeGoalStatus } from '../models/Goal.js';
import {
  calculateStreaks,
  buildWeeklyActivity,
  buildMonthlyProgress,
  buildHobbyDistribution,
  buildActivityHeatmap,
} from '../utils/statsHelper.js';

export const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [hobbies, activities, goals] = await Promise.all([
      Hobby.find({ user: userId }).sort({ createdAt: -1 }).lean(),
      Activity.find({ user: userId })
        .populate('hobby', 'name category')
        .sort({ date: -1, createdAt: -1 })
        .lean(),
      Goal.find({ user: userId }).populate('hobby', 'name category').sort({ deadline: 1 }).lean(),
    ]);

    const syncedGoals = goals.map((g) => ({
      ...g,
      status: computeGoalStatus(g.currentProgress, g.targetValue, g.deadline),
    }));

    const totalMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
    const activeHobbies = hobbies.filter((h) => h.status === 'Active').length;
    const completedGoals = syncedGoals.filter((g) => g.status === 'Completed').length;
    const { currentStreak } = calculateStreaks(activities);

    const upcomingGoals = syncedGoals.filter((g) => g.status !== 'Completed').slice(0, 4);

    return res.json({
      stats: {
        totalHobbies: hobbies.length,
        totalMinutes,
        activeHobbies,
        currentStreak,
        completedGoals,
      },
      weeklyActivity: buildWeeklyActivity(activities),
      monthlyProgress: buildMonthlyProgress(activities, 6),
      hobbyDistribution: buildHobbyDistribution(activities, hobbies),
      recentHobbies: hobbies.slice(0, 4),
      recentActivities: activities.slice(0, 5),
      upcomingGoals,
    });
  } catch (err) {
    return next(err);
  }
};

export const getStatisticsData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [hobbies, activities, goals] = await Promise.all([
      Hobby.find({ user: userId }).lean(),
      Activity.find({ user: userId }).populate('hobby', 'name category').lean(),
      Goal.find({ user: userId }).lean(),
    ]);

    const totalMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
    const { currentStreak, longestStreak } = calculateStreaks(activities);
    const hobbyBreakdown = buildHobbyDistribution(activities, hobbies);
    const mostActive = hobbyBreakdown[0] || null;

    const completedGoals = goals.filter(
      (g) => computeGoalStatus(g.currentProgress, g.targetValue, g.deadline) === 'Completed'
    ).length;
    const goalCompletionRate =
      goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0;

    return res.json({
      summary: {
        totalMinutes,
        mostActiveHobby: mostActive ? mostActive.name : 'None yet',
        mostActiveMinutes: mostActive ? mostActive.minutes : 0,
        longestStreak,
        currentStreak,
        goalCompletionRate,
        completedGoals,
        totalGoals: goals.length,
      },
      weeklyActivity: buildWeeklyActivity(activities),
      monthlyProgress: buildMonthlyProgress(activities, 6),
      hobbyBreakdown,
      heatmap: buildActivityHeatmap(activities, 112),
    });
  } catch (err) {
    return next(err);
  }
};

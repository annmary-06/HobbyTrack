import React, { useEffect, useState } from 'react';
import { Clock, Trophy, Flame, Target, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  WeeklyActivityChart,
  MonthlyProgressChart,
  HobbyDistributionChart,
  ActivityHeatmap,
} from '../components/charts/ActivityCharts';
import { formatDuration } from '../utils/constants';

const StatisticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/statistics');
        setStats(data);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load statistics'));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [toast]);

  if (loading) return <LoadingSpinner label="Analyzing your hobby statistics..." />;

  const summary = stats?.summary || {
    totalMinutes: 0,
    mostActiveHobby: 'None yet',
    mostActiveMinutes: 0,
    longestStreak: 0,
    currentStreak: 0,
    goalCompletionRate: 0,
  };

  const kpis = [
    {
      label: 'Total Hours Spent',
      value: formatDuration(summary.totalMinutes),
      sub: 'All-time logged',
      icon: Clock,
      tone: 'bg-pastel-sky text-sky-700',
    },
    {
      label: 'Most Active Hobby',
      value: summary.mostActiveHobby,
      sub:
        summary.mostActiveMinutes > 0
          ? `${formatDuration(summary.mostActiveMinutes)} logged`
          : 'Log sessions to discover',
      icon: Trophy,
      tone: 'bg-pastel-mint text-sage-700',
    },
    {
      label: 'Longest Activity Streak',
      value: `${summary.longestStreak} day${summary.longestStreak === 1 ? '' : 's'}`,
      sub: `Current streak: ${summary.currentStreak}d`,
      icon: Flame,
      tone: 'bg-pastel-peach text-orange-700',
    },
    {
      label: 'Goal Completion Rate',
      value: `${summary.goalCompletionRate}%`,
      sub: `${summary.completedGoals || 0} of ${summary.totalGoals || 0} goals`,
      icon: Target,
      tone: 'bg-pastel-lavender text-violet-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Statistics &amp; Progress
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Interactive insights into your time investment, streaks, and creative rhythm.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} hover padding="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${item.tone} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <Award className="w-4 h-4 text-slate-300" />
              </div>
              <p className="text-xl font-extrabold text-slate-900 truncate">{item.value}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1">{item.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Weekly & Monthly */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-900">Weekly Activity Statistics</h2>
          <p className="text-xs text-slate-500 mb-4">Daily hours over the past 7 days</p>
          <WeeklyActivityChart data={stats?.weeklyActivity || []} height={260} />
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900">Monthly Activity Statistics</h2>
          <p className="text-xs text-slate-500 mb-4">Hours invested over the last 6 months</p>
          <MonthlyProgressChart data={stats?.monthlyProgress || []} height={260} />
        </Card>
      </div>

      {/* Individual Hobby Breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-900">Time Share by Hobby</h2>
          <p className="text-xs text-slate-500 mb-4">Proportional breakdown across hobbies</p>
          <HobbyDistributionChart data={stats?.hobbyBreakdown || []} height={240} />
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900">Time Spent on Individual Hobbies</h2>
          <p className="text-xs text-slate-500 mb-4">Total hours per hobby</p>
          {!stats?.hobbyBreakdown?.length ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-400">
              No hobby hours recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={stats.hobbyBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EDF2F7" />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#334155', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => [`${value} hrs`, 'Total Time']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="hours" fill="#2D6A4F" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Activity Calendar / Heatmap */}
      <Card>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">Activity Heatmap Calendar</h2>
          <p className="text-xs text-slate-500">
            Daily consistency across the last 16 weeks (hover over any square for details)
          </p>
        </div>
        <ActivityHeatmap days={stats?.heatmap || []} />
      </Card>
    </div>
  );
};

export default StatisticsPage;

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Palette,
  Clock,
  Sparkles,
  Flame,
  Target,
  Plus,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  WeeklyActivityChart,
  MonthlyProgressChart,
  HobbyDistributionChart,
} from '../components/charts/ActivityCharts';
import { CATEGORY_MAP, formatDate, formatDuration } from '../utils/constants';

const getMotivation = (streak, totalHobbies) => {
  if (streak >= 7) {
    return `Amazing consistency! You're on a ${streak}-day streak — keep nurturing what brings you joy.`;
  }
  if (streak >= 1) {
    return `You're building real momentum with a ${streak}-day streak. A short session today keeps it glowing!`;
  }
  if (totalHobbies === 0) {
    return 'Welcome! Add your first hobby and log a quick session to begin your creative rhythm.';
  }
  return 'Every minute invested in your passions counts. Pick a hobby and enjoy a mindful session today.';
};

const DashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [toast]);

  if (loading) {
    return <LoadingSpinner label="Preparing your dashboard..." />;
  }

  const stats = data?.stats || {
    totalHobbies: 0,
    totalMinutes: 0,
    activeHobbies: 0,
    currentStreak: 0,
    completedGoals: 0,
  };

  const statCards = [
    {
      label: 'Total Hobbies',
      value: stats.totalHobbies,
      icon: Palette,
      tone: 'bg-pastel-mint text-sage-700',
    },
    {
      label: 'Total Hours Spent',
      value: formatDuration(stats.totalMinutes),
      icon: Clock,
      tone: 'bg-pastel-sky text-sky-700',
    },
    {
      label: 'Active Hobbies',
      value: stats.activeHobbies,
      icon: Sparkles,
      tone: 'bg-pastel-lavender text-violet-700',
    },
    {
      label: 'Current Streak',
      value: `${stats.currentStreak} day${stats.currentStreak === 1 ? '' : 's'}`,
      icon: Flame,
      tone: 'bg-pastel-peach text-orange-700',
    },
    {
      label: 'Completed Goals',
      value: stats.completedGoals,
      icon: Target,
      tone: 'bg-pastel-butter text-amber-800',
    },
  ];

  const firstName = (user?.name || 'Friend').split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Motivational Welcome Banner */}
      <div className="bg-gradient-to-r from-sage-700 via-sage-600 to-emerald-600 rounded-3xl p-6 sm:p-8 text-white shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sage-100 text-xs font-bold uppercase tracking-wider">
            Personal Hobby Hub
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, {firstName}!
          </h1>
          <p className="text-sage-50/95 text-sm sm:text-base leading-relaxed">
            {getMotivation(stats.currentStreak, stats.totalHobbies)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/activities">
            <Button className="bg-white text-sage-800 hover:bg-cream-50" icon={Plus}>
              Log Activity
            </Button>
          </Link>
          <Link to="/hobbies">
            <Button
              variant="outline"
              className="bg-sage-800/35 text-white border-sage-400/50 hover:bg-sage-800/55"
            >
              Manage Hobbies
            </Button>
          </Link>
        </div>
      </div>

      {/* 5 Key Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} hover padding="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${item.tone} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{item.value}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1">{item.label}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Weekly Activity</h2>
              <p className="text-xs text-slate-500">Hours logged over the last 7 days</p>
            </div>
            <Link
              to="/statistics"
              className="text-xs font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
            >
              Full stats <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <WeeklyActivityChart data={data?.weeklyActivity || []} />
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Monthly Progress</h2>
              <p className="text-xs text-slate-500">Total hours trend over recent months</p>
            </div>
            <Link
              to="/statistics"
              className="text-xs font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
            >
              Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <MonthlyProgressChart data={data?.monthlyProgress || []} />
        </Card>
      </div>

      {/* Hobby-Wise Time Distribution & Upcoming Goals */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Hobby-Wise Time Distribution</h2>
            <p className="text-xs text-slate-500">Where your creative hours go</p>
          </div>
          <HobbyDistributionChart data={data?.hobbyDistribution || []} />
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Upcoming Goals</h2>
              <p className="text-xs text-slate-500">Nearest milestones in progress</p>
            </div>
            <Link
              to="/goals"
              className="text-xs font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data?.upcomingGoals?.length ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No upcoming goals yet.{' '}
              <Link to="/goals" className="text-sage-600 font-semibold hover:underline">
                Set a goal
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {data.upcomingGoals.map((goal) => {
                const pct = Math.min(
                  100,
                  Math.round(((goal.currentProgress || 0) / (goal.targetValue || 1)) * 100)
                );
                return (
                  <div
                    key={goal._id}
                    className="p-3.5 rounded-2xl bg-cream-50 border border-slate-100 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{goal.title}</p>
                        <p className="text-xs text-slate-500">
                          {goal.hobby?.name || 'General'} · Due {formatDate(goal.deadline)}
                        </p>
                      </div>
                      <Badge tone={goal.status === 'Overdue' ? 'rose' : 'amber'}>
                        {pct}%
                      </Badge>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sage-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      {goal.currentProgress} / {goal.targetValue} {goal.targetType}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Recently Added Hobbies & Recent Activity History */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recently Added Hobbies</h2>
              <p className="text-xs text-slate-500">Your newest creative pursuits</p>
            </div>
            <Link
              to="/hobbies"
              className="text-xs font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
            >
              All hobbies <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data?.recentHobbies?.length ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No hobbies added yet.{' '}
              <Link to="/hobbies" className="text-sage-600 font-semibold hover:underline">
                Add your first hobby
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentHobbies.map((hobby) => {
                const cat = CATEGORY_MAP[hobby.category] || CATEGORY_MAP['Other Interests'];
                const CatIcon = cat.icon;
                return (
                  <Link
                    key={hobby._id}
                    to="/hobbies"
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-cream-50 hover:bg-sage-50/60 border border-slate-100 transition-colors"
                  >
                    {hobby.coverImage ? (
                      <img
                        src={hobby.coverImage}
                        alt={hobby.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-xl ${cat.bg} flex items-center justify-center shrink-0`}
                      >
                        <CatIcon className={`w-5 h-5 ${cat.text}`} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-800 truncate">{hobby.name}</p>
                      <p className="text-xs text-slate-500 truncate">{hobby.category}</p>
                    </div>
                    <Badge tone={hobby.status === 'Active' ? 'green' : 'amber'}>
                      {hobby.status}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Activity History</h2>
              <p className="text-xs text-slate-500">Latest sessions logged</p>
            </div>
            <Link
              to="/activities"
              className="text-xs font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
            >
              View log <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data?.recentActivities?.length ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No activities logged yet.{' '}
              <Link to="/activities" className="text-sage-600 font-semibold hover:underline">
                Log a session
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-cream-50 border border-slate-100"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {act.hobby?.name || 'Hobby Session'}
                    </p>
                    {act.notes && (
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{act.notes}</p>
                    )}
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(act.date)}
                    </p>
                  </div>
                  <Badge tone="green">{formatDuration(act.durationMinutes)}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CHART_COLORS } from '../../utils/constants';

const CustomTooltip = ({ active, payload, label, unit = 'hrs' }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-100 shadow-soft text-xs">
      {label && <p className="font-semibold text-slate-700 mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="font-medium text-sage-700 flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: entry.color || '#2D6A4F' }}
          />
          <span>{entry.name}:</span>
          <span className="font-bold">
            {entry.value} {unit}
          </span>
        </p>
      ))}
    </div>
  );
};

export const WeeklyActivityChart = ({ data = [], height = 250 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-400">
        No activity logged this week yet.
      </div>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDF2F7" />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#64748B', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#64748B', fontSize: 12 }}
          allowDecimals
        />
        <Tooltip content={<CustomTooltip unit="hrs" />} cursor={{ fill: '#F2F8F4' }} />
        <Bar
          dataKey="hours"
          name="Hours"
          fill="#3D8B62"
          radius={[8, 8, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export const MonthlyProgressChart = ({ data = [], height = 250 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-400">
        No monthly trend data yet.
      </div>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="sageArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDF2F7" />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#64748B', fontSize: 12 }}
        />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
        <Tooltip content={<CustomTooltip unit="hrs" />} />
        <Area
          type="monotone"
          dataKey="hours"
          name="Hours"
          stroke="#2D6A4F"
          strokeWidth={2.5}
          fill="url(#sageArea)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export const HobbyDistributionChart = ({ data = [], height = 250 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-400">
        Log activities to see your hobby distribution.
      </div>
    );
  }
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="w-full sm:w-1/2" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="hours"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
            >
              {data.map((_, idx) => (
                <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip unit="hrs" />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="w-full sm:w-1/2 space-y-2 max-h-56 overflow-y-auto scrollbar-thin pr-1">
        {data.map((item, idx) => (
          <div key={item.name} className="flex items-center justify-between text-sm gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              <span className="text-slate-700 font-medium truncate">{item.name}</span>
            </div>
            <span className="text-slate-500 font-semibold shrink-0">{item.hours}h</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ActivityHeatmap = ({ days = [] }) => {
  // days is an array of { date: 'YYYY-MM-DD', minutes: number, count: number } for the last 112 days (16 weeks)
  const getColor = (minutes) => {
    if (!minutes || minutes <= 0) return 'bg-slate-100';
    if (minutes < 30) return 'bg-sage-200';
    if (minutes < 60) return 'bg-sage-300';
    if (minutes < 120) return 'bg-sage-500';
    return 'bg-sage-700';
  };

  // Group into columns of 7 days (weeks)
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1.5 min-w-max">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.minutes} min (${day.count} session${
                    day.count === 1 ? '' : 's'
                  })`}
                  className={`w-4 h-4 rounded-[4px] ${getColor(
                    day.minutes
                  )} transition-transform hover:scale-125 cursor-default`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Last {weeks.length} weeks</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-xs bg-slate-100" />
          <span className="w-3 h-3 rounded-xs bg-sage-200" />
          <span className="w-3 h-3 rounded-xs bg-sage-300" />
          <span className="w-3 h-3 rounded-xs bg-sage-500" />
          <span className="w-3 h-3 rounded-xs bg-sage-700" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

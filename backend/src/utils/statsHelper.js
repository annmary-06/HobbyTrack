const toDayKey = (dateInput) => {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const roundHours = (minutes) => Number(((minutes || 0) / 60).toFixed(2));

/**
 * Computes current and longest consecutive-day streaks from a list of Activity records.
 */
export const calculateStreaks = (activities) => {
  if (!activities || activities.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueDays = Array.from(new Set(activities.map((a) => toDayKey(a.date)))).sort();
  if (uniqueDays.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Longest streak across all history
  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueDays[i]}T00:00:00`);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  // Current streak (active if last logged day is today or yesterday)
  const daySet = new Set(uniqueDays);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toDayKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDayKey(yesterday);

  let cursor = null;
  if (daySet.has(todayKey)) {
    cursor = new Date(today);
  } else if (daySet.has(yesterdayKey)) {
    cursor = new Date(yesterday);
  }

  let currentStreak = 0;
  while (cursor && daySet.has(toDayKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { currentStreak, longestStreak };
};

/**
 * Builds last-7-days chart series.
 */
export const buildWeeklyActivity = (activities) => {
  const dayMap = {};
  activities.forEach((a) => {
    const key = toDayKey(a.date);
    dayMap[key] = (dayMap[key] || 0) + (a.durationMinutes || 0);
  });

  const result = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    const key = toDayKey(d);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    result.push({
      day: label,
      date: key,
      hours: roundHours(dayMap[key] || 0),
      minutes: dayMap[key] || 0,
    });
  }
  return result;
};

/**
 * Builds last-6-months chart series.
 */
export const buildMonthlyProgress = (activities, monthCount = 6) => {
  const monthMap = {};
  activities.forEach((a) => {
    const d = new Date(a.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthMap[key] = (monthMap[key] || 0) + (a.durationMinutes || 0);
  });

  const now = new Date();
  const result = [];
  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    result.push({
      month: label,
      hours: roundHours(monthMap[key] || 0),
      minutes: monthMap[key] || 0,
    });
  }
  return result;
};

/**
 * Builds hobby-wise time distribution sorted descending.
 */
export const buildHobbyDistribution = (activities, hobbies) => {
  const nameById = {};
  hobbies.forEach((h) => {
    nameById[String(h._id)] = h.name;
  });

  const minsByHobby = {};
  activities.forEach((a) => {
    const id = String(a.hobby?._id || a.hobby);
    const name = a.hobby?.name || nameById[id] || 'Other';
    minsByHobby[name] = (minsByHobby[name] || 0) + (a.durationMinutes || 0);
  });

  return Object.entries(minsByHobby)
    .map(([name, minutes]) => ({
      name,
      minutes,
      hours: roundHours(minutes),
    }))
    .sort((a, b) => b.minutes - a.minutes);
};

/**
 * Builds 16-week (112 days) heatmap calendar data.
 */
export const buildActivityHeatmap = (activities, totalDays = 112) => {
  const map = {};
  activities.forEach((a) => {
    const key = toDayKey(a.date);
    if (!map[key]) map[key] = { minutes: 0, count: 0 };
    map[key].minutes += a.durationMinutes || 0;
    map[key].count += 1;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = [];
  for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    const key = toDayKey(d);
    days.push({
      date: key,
      minutes: map[key]?.minutes || 0,
      count: map[key]?.count || 0,
    });
  }
  return days;
};

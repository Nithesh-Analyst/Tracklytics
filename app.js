(function () {
  "use strict";

  /* ================================================================
     UTILITY FUNCTIONS
     ================================================================ */
  const $ = (s, p) => (p || document).querySelector(s);
  const $$ = (s, p) => [...(p || document).querySelectorAll(s)];
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const today = () => fmt(new Date());
  const fmt = (d) => {
    const dt = d instanceof Date ? d : new Date(d);
    return (
      dt.getFullYear() +
      "-" +
      String(dt.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(dt.getDate()).padStart(2, "0")
    );
  };
  const daysBetween = (a, b) =>
    Math.round((new Date(b) - new Date(a)) / 864e5);
  const dayOfWeek = (d) => (new Date(d).getDay() + 6) % 7;
  const dayName = (d) =>
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][dayOfWeek(d)];
  const dayNameFull = (i) =>
    [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ][i];
  const monthName = (m) =>
    [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ][m];
  const fmtTime = (s) => {
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      sec = Math.floor(s % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };
  const fmtTimeMini = (s) => {
    if (s < 60) return `${Math.round(s)}s`;
    if (s < 3600) return `${Math.round(s / 60)}m`;
    return `${(s / 3600).toFixed(1)}h`;
  };
  const addDays = (d, n) => {
    const dt = new Date(d);
    dt.setDate(dt.getDate() + n);
    return fmt(dt);
  };
  const parseDate = (s) => new Date(s + "T00:00:00");
  const hashStr = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const escHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* ================================================================
     CONSTANTS
     ================================================================ */
  const CATEGORIES = [
    "Health",
    "Learning",
    "Productivity",
    "Finance",
    "Personal Growth",
    "Fitness",
    "Mindfulness",
    "Social",
    "Creative",
    "Career",
  ];
  const COLORS_CAT = {
    Health: "#22c55e",
    Learning: "#3b82f6",
    Productivity: "#a855f7",
    Finance: "#eab308",
    "Personal Growth": "#ec4899",
    Fitness: "#f97316",
    Mindfulness: "#06b6d4",
    Social: "#f43f5e",
    Creative: "#8b5cf6",
    Career: "#14b8a6",
  };
  const PRIORITIES = [
    { val: 1, label: "Low", color: "#888" },
    { val: 2, label: "Medium-Low", color: "#3b82f6" },
    { val: 3, label: "Medium", color: "#eab308" },
    { val: 4, label: "High", color: "#f97316" },
    { val: 5, label: "Critical", color: "#ef4444" },
  ];
  const QUOTES = [
    {
      text: "The secret of getting ahead is getting started.",
      author: "Mark Twain",
    },
    {
      text: "It does not matter how slowly you go as long as you do not stop.",
      author: "Confucius",
    },
    {
      text: "Success is the sum of small efforts repeated day in and day out.",
      author: "Robert Collier",
    },
    {
      text: "Motivation is what gets you started. Habit is what keeps you going.",
      author: "Jim Ryun",
    },
    {
      text: "We are what we repeatedly do. Excellence is not an act, but a habit.",
      author: "Aristotle",
    },
    {
      text: "Small daily improvements are the key to staggering long-term results.",
      author: "Unknown",
    },
    {
      text: "A journey of a thousand miles begins with a single step.",
      author: "Lao Tzu",
    },
    {
      text: "Every action you take is a vote for the type of person you wish to become.",
      author: "James Clear",
    },
    {
      text: "Discipline is choosing between what you want now and what you want most.",
      author: "Abraham Lincoln",
    },
    {
      text: "Fall seven times, stand up eight.",
      author: "Japanese Proverb",
    },
    {
      text: "Your habits shape your identity, and your identity shapes your habits.",
      author: "James Clear",
    },
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
    },
  ];
  const HABIT_TEMPLATES = [
    {
      name: "Meditate",
      type: "timer",
      category: "Mindfulness",
      priority: 4,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Read 30 pages",
      type: "measurable",
      category: "Learning",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "pages",
      metricTarget: 30,
    },
    {
      name: "Drink 8 glasses water",
      type: "measurable",
      category: "Health",
      priority: 4,
      schedule: { type: "daily" },
      metricLabel: "glasses",
      metricTarget: 8,
    },
    {
      name: "Exercise",
      type: "yesno",
      category: "Fitness",
      priority: 5,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "10000 Steps",
      type: "measurable",
      category: "Fitness",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "steps",
      metricTarget: 10000,
    },
    {
      name: "Journal",
      type: "yesno",
      category: "Personal Growth",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "No Social Media",
      type: "yesno",
      category: "Productivity",
      priority: 4,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
      isBreakHabit: true,
    },
    {
      name: "Study",
      type: "timer",
      category: "Learning",
      priority: 5,
      schedule: { type: "weekdays" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Wake up early",
      type: "yesno",
      category: "Health",
      priority: 4,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Cold Shower",
      type: "yesno",
      category: "Health",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Practice Guitar",
      type: "timer",
      category: "Creative",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Save Money",
      type: "measurable",
      category: "Finance",
      priority: 3,
      schedule: { type: "monthly" },
      metricLabel: "dollars",
      metricTarget: 500,
    },
    {
      name: "Gratitude List",
      type: "yesno",
      category: "Mindfulness",
      priority: 3,
      schedule: { type: "daily" },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Network",
      type: "yesno",
      category: "Social",
      priority: 2,
      schedule: { type: "weekly", dayOfWeek: 2 },
      metricLabel: "",
      metricTarget: 0,
    },
    {
      name: "Learn Vocabulary",
      type: "measurable",
      category: "Learning",
      priority: 2,
      schedule: { type: "daily" },
      metricLabel: "words",
      metricTarget: 10,
    },
  ];

  /* ================================================================
     ACHIEVEMENTS (48)
     ================================================================ */
  const ACHIEVEMENTS = [
    {
      id: "first_habit",
      icon: "🌱",
      name: "First Seed",
      desc: "Create your first habit",
      check: (d) => d.habits.length >= 1,
    },
    {
      id: "five_habits",
      icon: "🌿",
      name: "Garden Started",
      desc: "Create 5 habits",
      check: (d) => d.habits.length >= 5,
    },
    {
      id: "ten_habits",
      icon: "🌳",
      name: "Forest Builder",
      desc: "Create 10 habits",
      check: (d) => d.habits.length >= 10,
    },
    {
      id: "twenty_habits",
      icon: "🏞️",
      name: "Ecosystem",
      desc: "Create 20 habits",
      check: (d) => d.habits.length >= 20,
    },
    {
      id: "streak_3",
      icon: "✨",
      name: "Getting Started",
      desc: "3-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 3),
    },
    {
      id: "streak_7",
      icon: "🔥",
      name: "On Fire",
      desc: "7-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 7),
    },
    {
      id: "streak_14",
      icon: "💪",
      name: "Two Weeks Strong",
      desc: "14-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 14),
    },
    {
      id: "streak_21",
      icon: "🧠",
      name: "Habit Formed",
      desc: "21-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 21),
    },
    {
      id: "streak_30",
      icon: "💎",
      name: "Diamond Streak",
      desc: "30-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 30),
    },
    {
      id: "streak_60",
      icon: "🌟",
      name: "Sixty Superstar",
      desc: "60-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 60),
    },
    {
      id: "streak_100",
      icon: "👑",
      name: "Legendary",
      desc: "100-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 100),
    },
    {
      id: "streak_365",
      icon: "🏆",
      name: "Year Champion",
      desc: "365-day streak",
      check: (d) => d.habits.some((h) => h.currentStreak >= 365),
    },
    {
      id: "task_1",
      icon: "📝",
      name: "First Task",
      desc: "Complete 1 task",
      check: (d) => d.lifetime.totalTasksCompleted >= 1,
    },
    {
      id: "task_10",
      icon: "✔️",
      name: "Task Slayer",
      desc: "Complete 10 tasks",
      check: (d) => d.lifetime.totalTasksCompleted >= 10,
    },
    {
      id: "task_25",
      icon: "🎯",
      name: "Quarter Century",
      desc: "Complete 25 tasks",
      check: (d) => d.lifetime.totalTasksCompleted >= 25,
    },
    {
      id: "task_50",
      icon: "⚔️",
      name: "Task Warrior",
      desc: "Complete 50 tasks",
      check: (d) => d.lifetime.totalTasksCompleted >= 50,
    },
    {
      id: "task_100",
      icon: "🏅",
      name: "Centurion",
      desc: "Complete 100 tasks",
      check: (d) => d.lifetime.totalTasksCompleted >= 100,
    },
    {
      id: "task_500",
      icon: "💫",
      name: "Task Legend",
      desc: "Complete 500 tasks",
      check: (d) => d.lifetime.totalTasksCompleted >= 500,
    },
    {
      id: "goal_first",
      icon: "🎯",
      name: "Goal Setter",
      desc: "Create first goal",
      check: (d) => d.goals.length >= 1,
    },
    {
      id: "goal_done",
      icon: "🏆",
      name: "Goal Crusher",
      desc: "Complete a goal",
      check: (d) => d.goals.some((g) => g.completed),
    },
    {
      id: "goal_five",
      icon: "🌠",
      name: "Five Goals Down",
      desc: "Complete 5 goals",
      check: (d) => d.goals.filter((g) => g.completed).length >= 5,
    },
    {
      id: "habits_50",
      icon: "⭐",
      name: "Fifty Strong",
      desc: "50 habit completions",
      check: (d) => d.lifetime.totalHabitsCompleted >= 50,
    },
    {
      id: "habits_100",
      icon: "💯",
      name: "Century Mark",
      desc: "100 habit completions",
      check: (d) => d.lifetime.totalHabitsCompleted >= 100,
    },
    {
      id: "habits_500",
      icon: "🌟",
      name: "500 Club",
      desc: "500 habit completions",
      check: (d) => d.lifetime.totalHabitsCompleted >= 500,
    },
    {
      id: "habits_1000",
      icon: "🔱",
      name: "Thousandaire",
      desc: "1000 habit completions",
      check: (d) => d.lifetime.totalHabitsCompleted >= 1000,
    },
    {
      id: "timer_1h",
      icon: "⏱️",
      name: "Hour Power",
      desc: "1 hour on timer habits",
      check: (d) => d.lifetime.totalTimeSpent >= 3600,
    },
    {
      id: "timer_10h",
      icon: "⏰",
      name: "Time Lord",
      desc: "10 hours on timers",
      check: (d) => d.lifetime.totalTimeSpent >= 36000,
    },
    {
      id: "timer_50h",
      icon: "⌛",
      name: "Time Master",
      desc: "50 hours on timers",
      check: (d) => d.lifetime.totalTimeSpent >= 180000,
    },
    {
      id: "timer_100h",
      icon: "🕰️",
      name: "Century Hours",
      desc: "100 hours on timers",
      check: (d) => d.lifetime.totalTimeSpent >= 360000,
    },
    {
      id: "perfect_day",
      icon: "💯",
      name: "Perfect Day",
      desc: "All habits done in a day",
      check: () => false,
    },
    {
      id: "perfect_week",
      icon: "🌈",
      name: "Perfect Week",
      desc: "7 consecutive perfect days",
      check: () => false,
    },
    {
      id: "chain_complete",
      icon: "🔗",
      name: "Chain Master",
      desc: "Complete a habit chain",
      check: () => false,
    },
    {
      id: "early_bird",
      icon: "🐦",
      name: "Early Bird",
      desc: "Use app for 30 days",
      check: (d) => daysBetween(d.lifetime.startDate, today()) >= 30,
    },
    {
      id: "veteran",
      icon: "🎖️",
      name: "Veteran",
      desc: "Use app for 100 days",
      check: (d) => daysBetween(d.lifetime.startDate, today()) >= 100,
    },
    {
      id: "one_year",
      icon: "📅",
      name: "Annual Pro",
      desc: "Use app for 365 days",
      check: (d) => daysBetween(d.lifetime.startDate, today()) >= 365,
    },
    {
      id: "break_7",
      icon: "🚫",
      name: "Clean Week",
      desc: "7 days clean",
      check: (d) =>
        d.habits.some((h) => h.isBreakHabit && h.daysClean >= 7),
    },
    {
      id: "break_30",
      icon: "🛡️",
      name: "Month Shield",
      desc: "30 days clean",
      check: (d) =>
        d.habits.some((h) => h.isBreakHabit && h.daysClean >= 30),
    },
    {
      id: "break_90",
      icon: "🏰",
      name: "Fortress",
      desc: "90 days clean",
      check: (d) =>
        d.habits.some((h) => h.isBreakHabit && h.daysClean >= 90),
    },
    {
      id: "all_categories",
      icon: "🌍",
      name: "Well-Rounded",
      desc: "Habits in 5+ categories",
      check: (d) => {
        const c = new Set(
          d.habits.filter((h) => !h.archived).map((h) => h.category)
        );
        return c.size >= 5;
      },
    },
    {
      id: "multi_streak",
      icon: "🔥🔥",
      name: "Multi-Streak",
      desc: "3+ habits with 7+ streaks",
      check: (d) => d.habits.filter((h) => h.currentStreak >= 7).length >= 3,
    },
    {
      id: "perfect_3",
      icon: "💎💎",
      name: "Triple Perfect",
      desc: "3 perfect days total",
      check: (d) => (d.lifetime.perfectDays || 0) >= 3,
    },
    {
      id: "perfect_10",
      icon: "👑💎",
      name: "Perfect 10",
      desc: "10 perfect days total",
      check: (d) => (d.lifetime.perfectDays || 0) >= 10,
    },
    {
      id: "night_owl",
      icon: "🦉",
      name: "Night Owl",
      desc: "Complete a habit after 10 PM",
      check: () => false,
    },
    {
      id: "comeback",
      icon: "🔄",
      name: "Comeback Kid",
      desc: "Resume a habit after reset",
      check: () => false,
    },
    {
      id: "data_backup",
      icon: "💾",
      name: "Data Guardian",
      desc: "Export your data",
      check: () => false,
    },
    {
      id: "speed_demon",
      icon: "⚡",
      name: "Speed Demon",
      desc: "Complete 5 habits in one day",
      check: () => false,
    },
    {
      id: "explorer",
      icon: "🧭",
      name: "Explorer",
      desc: "Visit all app sections",
      check: () => false,
    },
    {
      id: "milestone_master",
      icon: "🗿",
      name: "Milestone Master",
      desc: "Complete 10 milestones",
      check: (d) => {
        let c = 0;
        d.goals.forEach((g) => {
          c += g.milestones.filter((m) => m.completed).length;
        });
        return c >= 10;
      },
    },
  ];

  /* ================================================================
     SVG CHART UTILITIES
     ================================================================ */
  const SVG = {
    ns: "http://www.w3.org/2000/svg",

    progressRing(pct, size, color, label) {
      size = size || 100;
      const sw = 8,
        r = (size - sw) / 2,
        circ = 2 * Math.PI * r,
        dash = (clamp(pct, 0, 100) / 100) * circ;
      color = color || "var(--green)";
      return `<div style="position:relative;width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);position:absolute">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg4)" stroke-width="${sw}"/>
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}"
            stroke-dasharray="${dash} ${circ - dash}" stroke-linecap="round"
            style="transition:stroke-dasharray 1.2s var(--ease)"/>
        </svg>
        <div style="text-align:center;z-index:1">
          <div style="font-size:${size / 5}px;font-weight:800">${Math.round(pct)}%</div>
          ${label ? `<div style="font-size:${size / 10}px;color:var(--fg3)">${label}</div>` : ""}
        </div>
      </div>`;
    },

    donutChart(data, size, sw) {
      size = size || 160;
      sw = sw || 20;
      const r = (size - sw) / 2,
        cx = size / 2,
        cy = size / 2,
        circ = 2 * Math.PI * r;
      const total = data.reduce((s, d) => s + d.value, 0);
      if (total === 0)
        return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg4)" stroke-width="${sw}"/></svg>`;
      let offset = 0,
        svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">`;
      data.forEach((d, i) => {
        const pct = d.value / total,
          len = pct * circ;
        svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.color}" stroke-width="${sw}"
          stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="-${offset}"
          style="transition:stroke-dasharray 1s ease ${i * 0.1}s"><title>${escHtml(d.label)}: ${d.value}</title></circle>`;
        offset += len;
      });
      svg += `</svg>`;
      return svg;
    },

    sparkline(data, w, h, color) {
      w = w || 100;
      h = h || 26;
      color = color || "var(--green)";
      if (!data || !data.length) return "";
      const max = Math.max(...data, 1),
        min = Math.min(...data, 0),
        range = max - min || 1;
      const pts = data
        .map(
          (v, i) =>
            `${(i / Math.max(data.length - 1, 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`
        )
        .join(" ");
      const lastX = ((data.length - 1) / Math.max(data.length - 1, 1)) * w;
      const lastY =
        h - ((data[data.length - 1] - min) / range) * (h - 4) - 2;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">
        <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 1px 2px ${color}30)"/>
        <circle cx="${lastX}" cy="${lastY}" r="3" fill="${color}" stroke="var(--bg2)" stroke-width="1.5"/>
      </svg>`;
    },

    lineChart(datasets, labels, w, h) {
      w = w || 500;
      h = h || 200;
      const pad = { top: 20, right: 20, bottom: 30, left: 40 };
      const cw = w - pad.left - pad.right,
        ch = h - pad.top - pad.bottom;
      let allVals = [];
      datasets.forEach((ds) => allVals.push(...ds.data));
      const max = Math.max(...allVals, 1);
      let svg = `<svg width="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">`;
      for (let i = 0; i <= 4; i++) {
        const y = pad.top + (ch / 4) * i;
        const val = Math.round(max - (max / 4) * i);
        svg += `<line x1="${pad.left}" y1="${y}" x2="${w - pad.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="3"/>`;
        svg += `<text x="${pad.left - 6}" y="${y + 3}" text-anchor="end" fill="var(--fg4)" font-size="9">${val}</text>`;
      }
      const step = Math.max(Math.floor(labels.length / 7), 1);
      labels.forEach((l, i) => {
        if (i % step === 0 || i === labels.length - 1) {
          const x = pad.left + (i / Math.max(labels.length - 1, 1)) * cw;
          svg += `<text x="${x}" y="${h - 6}" text-anchor="middle" fill="var(--fg4)" font-size="8">${l}</text>`;
        }
      });
      datasets.forEach((ds) => {
        const pts = ds.data.map((v, i) => {
          const x = pad.left + (i / Math.max(ds.data.length - 1, 1)) * cw;
          const y = pad.top + ch - (v / max) * ch;
          return `${x},${y}`;
        });
        const firstX = pad.left,
          lastX = pad.left + cw;
        svg += `<polygon points="${pts.join(" ")} ${lastX},${pad.top + ch} ${firstX},${pad.top + ch}" fill="${ds.color}12"/>`;
        svg += `<polyline points="${pts.join(" ")}" fill="none" stroke="${ds.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 2px 4px ${ds.color}25)"/>`;
        if (ds.data.length <= 31) {
          ds.data.forEach((v, i) => {
            const x =
              pad.left + (i / Math.max(ds.data.length - 1, 1)) * cw;
            const y = pad.top + ch - (v / max) * ch;
            svg += `<circle cx="${x}" cy="${y}" r="3" fill="${ds.color}" stroke="var(--bg2)" stroke-width="1.5"/>`;
          });
        }
      });
      svg += `</svg>`;
      return svg;
    },

    radarChart(labels, datasets, size) {
      size = size || 240;
      const cx = size / 2,
        cy = size / 2,
        r = size / 2 - 30;
      const n = labels.length,
        aStep = (2 * Math.PI) / n;
      let svg = `<svg width="100%" viewBox="0 0 ${size} ${size}" preserveAspectRatio="xMidYMid meet">`;
      for (let ring = 1; ring <= 4; ring++) {
        const rr = (r / 4) * ring;
        const pts = [];
        for (let i = 0; i < n; i++) {
          const a = aStep * i - Math.PI / 2;
          pts.push(
            `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`
          );
        }
        svg += `<polygon points="${pts.join(" ")}" fill="none" stroke="var(--border)" stroke-width="0.5"/>`;
      }
      for (let i = 0; i < n; i++) {
        const a = aStep * i - Math.PI / 2;
        const ex = cx + r * Math.cos(a),
          ey = cy + r * Math.sin(a);
        svg += `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="var(--border)" stroke-width="0.5"/>`;
        const lx = cx + (r + 18) * Math.cos(a),
          ly = cy + (r + 18) * Math.sin(a);
        svg += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="var(--fg3)" font-size="9">${labels[i]}</text>`;
      }
      datasets.forEach((ds) => {
        const pts = ds.data.map((v, i) => {
          const val = clamp(v, 0, 100) / 100;
          const a = aStep * i - Math.PI / 2;
          return `${cx + r * val * Math.cos(a)},${cy + r * val * Math.sin(a)}`;
        });
        svg += `<polygon points="${pts.join(" ")}" fill="${ds.color}20" stroke="${ds.color}" stroke-width="2"/>`;
        ds.data.forEach((v, i) => {
          const val = clamp(v, 0, 100) / 100;
          const a = aStep * i - Math.PI / 2;
          svg += `<circle cx="${cx + r * val * Math.cos(a)}" cy="${cy + r * val * Math.sin(a)}" r="4" fill="${ds.color}" stroke="var(--bg2)" stroke-width="2"/>`;
        });
      });
      svg += `</svg>`;
      return svg;
    },

    miniCalendar(year, month, data) {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const startDow = (new Date(year, month, 1).getDay() + 6) % 7;
      let html = `<div style="text-align:center;margin-bottom:6px;font-weight:700;font-size:0.78rem">${monthName(month)} ${year}</div>`;
      html += `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;font-size:0.62rem">`;
      ["M", "T", "W", "T", "F", "S", "S"].forEach(
        (d) =>
          (html += `<div style="text-align:center;color:var(--fg4);padding:2px;font-weight:700">${d}</div>`)
      );
      for (let i = 0; i < startDow; i++) html += `<div></div>`;
      for (let d = 1; d <= daysInMonth; d++) {
        const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const val = data[ds] || 0;
        let bg = "var(--bg4)",
          tc = "var(--fg4)";
        if (val === 1) {
          bg = "var(--green)";
          tc = "#fff";
        } else if (val === -1) {
          bg = "var(--red)";
          tc = "#fff";
        } else if (typeof val === "number" && val > 0) {
          bg = `rgba(34,197,94,${val})`;
          tc = val > 0.5 ? "#fff" : "var(--fg3)";
        }
        html += `<div style="text-align:center;padding:3px;background:${bg};border-radius:3px;color:${tc};cursor:default;transition:all 0.2s" title="${ds}: ${typeof val === "number" ? Math.round(val * 100) + "%" : val}">${d}</div>`;
      }
      html += `</div>`;
      return html;
    },
  };

  /* ================================================================
     CONFETTI SYSTEM (Canvas-based)
     ================================================================ */
  class ConfettiSystem {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.particles = [];
      this.running = false;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }
    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
    launch(count) {
      count = count || 120;
      const colors = [
        "#22c55e",
        "#3b82f6",
        "#a855f7",
        "#eab308",
        "#ec4899",
        "#f97316",
        "#06b6d4",
        "#ef4444",
        "#fff",
      ];
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: this.canvas.width * 0.5 + (Math.random() - 0.5) * 200,
          y: this.canvas.height * 0.3,
          vx: (Math.random() - 0.5) * 16,
          vy: -Math.random() * 18 - 5,
          w: Math.random() * 8 + 3,
          h: Math.random() * 6 + 3,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * 360,
          rotV: (Math.random() - 0.5) * 15,
          gravity: 0.35 + Math.random() * 0.15,
          life: 1,
          decay: 0.005 + Math.random() * 0.008,
        });
      }
      if (!this.running) {
        this.running = true;
        this.animate();
      }
    }
    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles = this.particles.filter((p) => p.life > 0);
      this.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rot += p.rotV;
        p.life -= p.decay;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rot * Math.PI) / 180);
        this.ctx.globalAlpha = p.life;
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        this.ctx.restore();
      });
      if (this.particles.length > 0) {
        requestAnimationFrame(() => this.animate());
      } else {
        this.running = false;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
    }
  }

  /* ================================================================
     DEFAULT DATA STRUCTURE
     ================================================================ */
  function defaultData() {
    return {
      habits: [],
      habitHistory: {},
      tasks: [],
      goals: [],
      chains: [],
      unlockedAchievements: [],
      visitedSections: [],
      settings: { theme: "dark", showQuotes: true },
      lifetime: {
        totalHabitsCompleted: 0,
        totalTasksCompleted: 0,
        longestStreak: 0,
        totalProductiveDays: 0,
        totalTimeSpent: 0,
        startDate: today(),
        perfectDays: 0,
      },
    };
  }

  /* ================================================================
     MAIN APP CLASS
     ================================================================ */
  class TracklyticsApp {
    constructor() {
      this.data = this.load();
      this.section = "dashboard";
      this.selectedHabitId = null;
      this.timerHabitId = null;
      this.timerElapsed = 0;
      this.timerRunning = false;
      this.timerInterval = null;
      this._pausedElapsed = 0;
      this.timerStart = 0;
      this.confirmCb = null;
      this.confetti = new ConfettiSystem($("#confettiCanvas"));
      this.init();
    }

    /* ---- persistence ---- */
    load() {
      try {
        const raw = localStorage.getItem("Tracklytics_data");
        if (raw) {
          const d = JSON.parse(raw);
          const def = defaultData();
          return {
            ...def,
            ...d,
            settings: { ...def.settings, ...(d.settings || {}) },
            lifetime: { ...def.lifetime, ...(d.lifetime || {}) },
          };
        }
      } catch (e) {
        console.error("Load error", e);
      }
      return defaultData();
    }
    save() {
      try {
        localStorage.setItem("Tracklytics_data", JSON.stringify(this.data));
      } catch (e) {
        console.error("Save error", e);
      }
    }

    /* ---- init ---- */
    init() {
      this.applyTheme();
      this.bindNav();
      this.bindTopBar();
      this.bindKeyboard();
      this.bindSearch();
      this.bindScrollTop();
      this.startClock();
      this.recalcAllStreaks();
      this.recalcBreakStreaks();
      this.showPreloader();
    }

    showPreloader() {
      setTimeout(() => {
        const pl = $("#preloader");
        if (pl) pl.classList.add("fade-out");
        const app = $("#app");
        if (app) {
          app.classList.remove("app-hidden");
          app.classList.add("app-visible");
        }
        setTimeout(() => {
          if (pl) pl.style.display = "none";
          this.render();
          this.updateTopBar();
          this.updateNavBadges();
          this.updateFooterStreak();
        }, 600);
      }, 1800);
    }

    applyTheme() {
      document.body.className =
        this.data.settings.theme === "dark" ? "dark-mode" : "light-mode";
    }
    toggleTheme() {
      this.data.settings.theme =
        this.data.settings.theme === "dark" ? "light" : "dark";
      this.applyTheme();
      this.save();
    }

    /* ---- bindings ---- */
    bindNav() {
      $$(".nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => this.navigateTo(btn.dataset.sec));
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          btn.style.setProperty("--x", ((e.clientX - rect.left) / rect.width) * 100 + "%");
          btn.style.setProperty("--y", ((e.clientY - rect.top) / rect.height) * 100 + "%");
        });
      });
    }

    bindTopBar() {
      $("#menuToggle").addEventListener("click", () => {
        const sb = $("#sidebar");
        const ov = $("#sidebarOverlay");
        const mt = $("#menuToggle");
        sb.classList.toggle("open");
        ov.classList.toggle("visible");
        mt.classList.toggle("active");
      });
      $("#sidebarOverlay").addEventListener("click", () => {
        $("#sidebar").classList.remove("open");
        $("#sidebarOverlay").classList.remove("visible");
        $("#menuToggle").classList.remove("active");
      });
      $("#themeToggle").addEventListener("click", () => this.toggleTheme());
      $("#quickAddBtn").addEventListener("click", () => this.openQuickAdd());
      $("#modalClose").addEventListener("click", () => this.closeModal());
      $("#modalOverlay").addEventListener("click", (e) => {
        if (e.target === $("#modalOverlay")) this.closeModal();
      });
      $("#confirmCancel").addEventListener("click", () => {
        $("#confirmDialog").classList.add("hidden");
        this.confirmCb = null;
      });
      $("#confirmOk").addEventListener("click", () => {
        $("#confirmDialog").classList.add("hidden");
        if (this.confirmCb) this.confirmCb();
        this.confirmCb = null;
      });
    }

    bindKeyboard() {
      document.addEventListener("keydown", (e) => {
        const tag = e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
          if (e.key === "Escape") e.target.blur();
          return;
        }
        if (e.key === "n" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          this.openQuickAdd();
        }
        if (e.key === "Escape") {
          this.closeModal();
          this.closeSearch();
        }
        if (e.key === "/") {
          e.preventDefault();
          const s = $("#globalSearch");
          if (s) s.focus();
        }
        if (e.key === "t" && !e.ctrlKey && !e.metaKey) this.toggleTheme();
        const navMap = {
          1: "dashboard",
          2: "habits",
          3: "tasks",
          4: "goals",
          5: "analytics",
          6: "reports",
          7: "insights",
          8: "achievements",
          9: "settings",
        };
        if (navMap[e.key]) this.navigateTo(navMap[e.key]);
      });
    }

    bindSearch() {
      const input = $("#globalSearch");
      if (!input) return;
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        if (q.length < 2) {
          this.closeSearch();
          return;
        }
        this.openSearch(q);
      });
      input.addEventListener("focus", () => {
        const q = input.value.trim().toLowerCase();
        if (q.length >= 2) this.openSearch(q);
      });
    }

    openSearch(q) {
      const results = [];
      this.data.habits.forEach((h) => {
        if (h.name.toLowerCase().includes(q))
          results.push({
            type: "habit",
            icon: h.isBreakHabit ? "🚫" : "🔄",
            name: h.name,
            sub: h.category,
            id: h.id,
          });
      });
      this.data.tasks.forEach((t) => {
        if (t.title.toLowerCase().includes(q))
          results.push({
            type: "task",
            icon: "✅",
            name: t.title,
            sub: t.completed ? "Done" : "Pending",
            id: t.id,
          });
      });
      this.data.goals.forEach((g) => {
        if (g.name.toLowerCase().includes(q))
          results.push({
            type: "goal",
            icon: "🎯",
            name: g.name,
            sub: g.completed ? "Done" : "Active",
            id: g.id,
          });
      });
      const container = $("#searchResults");
      const inner = $("#searchResultsInner");
      if (results.length === 0) {
        inner.innerHTML = `<div class="empty-state" style="padding:40px"><span class="empty-icon">🔍</span><h3>No results for "${escHtml(q)}"</h3></div>`;
      } else {
        inner.innerHTML = results
          .slice(0, 20)
          .map(
            (r) =>
              `<div class="search-result-item" data-type="${r.type}" data-id="${r.id}">
            <span class="sr-icon">${r.icon}</span>
            <div class="sr-info"><div class="sr-name">${escHtml(r.name)}</div><div class="sr-type">${r.type} · ${escHtml(r.sub)}</div></div>
          </div>`
          )
          .join("");
        $$(".search-result-item", inner).forEach((el) => {
          el.addEventListener("click", () => {
            this.closeSearch();
            if (el.dataset.type === "habit") {
              this.selectedHabitId = el.dataset.id;
              this.section = "habits";
            } else if (el.dataset.type === "task") {
              this.section = "tasks";
            } else if (el.dataset.type === "goal") {
              this.section = "goals";
            }
            this.render();
          });
        });
      }
      container.classList.remove("hidden");
      container.addEventListener(
        "click",
        (e) => {
          if (e.target === container) this.closeSearch();
        },
        { once: true }
      );
    }

    closeSearch() {
      $("#searchResults").classList.add("hidden");
    }

    bindScrollTop() {
      const btn = $("#scrollTopBtn");
      const content = $("#contentArea");
      if (!content || !btn) return;
      const mainEl = $("#mainContent");
      window.addEventListener("scroll", () => {
        btn.classList.toggle("visible", window.scrollY > 400);
      });
      btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    startClock() {
      const update = () => {
        const n = new Date();
        const ct = $(".clock-time");
        const cd = $(".clock-date");
        if (ct) ct.textContent = n.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        if (cd) cd.textContent = n.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      };
      update();
      setInterval(update, 1000);
    }

    updateTopBar() {
      const score = this.getProductivityScore(today());
      const ring = $("#miniRingFill");
      const val = $("#miniRingVal");
      if (ring)
        ring.setAttribute("stroke-dasharray", `${score} ${100 - score}`);
      if (ring) {
        const col =
          score >= 70
            ? "var(--green)"
            : score >= 40
              ? "var(--yellow)"
              : "var(--red)";
        ring.setAttribute("stroke", col);
      }
      if (val) val.textContent = score + "%";
    }

    updateNavBadges() {
      const hb = $("#navHabitsBadge");
      const tb = $("#navTasksBadge");
      const scheduled = this.getScheduledHabits(today()).filter(
        (h) => !h.isBreakHabit
      );
      const { done, total } = this.getDailyCompletions(today());
      const remaining = total - done;
      if (hb) hb.textContent = remaining > 0 ? remaining : "";
      const overdue = this.getFilteredTasks("overdue").length;
      if (tb) tb.textContent = overdue > 0 ? overdue : "";
    }

    updateFooterStreak() {
      const el = $("#footerStreak");
      if (el) el.textContent = this.data.lifetime.longestStreak || 0;
    }

    navigateTo(sec) {
      this.section = sec;
      this.selectedHabitId = null;
      $$(".nav-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.sec === sec)
      );
      const titles = {
        dashboard: "Dashboard",
        habits: "Habits",
        tasks: "Tasks",
        goals: "Goals",
        analytics: "Analytics",
        reports: "Reports",
        insights: "Smart Insights",
        achievements: "Achievements",
        settings: "Settings",
      };
      $("#sectionTitle").textContent = titles[sec] || sec;
      $("#sidebar").classList.remove("open");
      $("#sidebarOverlay").classList.remove("visible");
      $("#menuToggle").classList.remove("active");

      if (!this.data.visitedSections) this.data.visitedSections = [];
      if (!this.data.visitedSections.includes(sec)) {
        this.data.visitedSections.push(sec);
        this.save();
        if (this.data.visitedSections.length >= 9)
          this.unlockAchievement("explorer");
      }

      window.scrollTo({ top: 0 });
      this.render();
    }

    render() {
      const area = $("#contentArea");
      if (!area) return;
      area.innerHTML = "";
      area.style.animation = "none";
      void area.offsetHeight;
      area.style.animation = "contentIn 0.5s ease";

      if (this.selectedHabitId) {
        this.renderHabitDetail(area);
        return;
      }

      switch (this.section) {
        case "dashboard":
          this.renderDashboard(area);
          break;
        case "habits":
          this.renderHabits(area);
          break;
        case "tasks":
          this.renderTasks(area);
          break;
        case "goals":
          this.renderGoals(area);
          break;
        case "analytics":
          this.renderAnalytics(area);
          break;
        case "reports":
          this.renderReports(area);
          break;
        case "insights":
          this.renderInsights(area);
          break;
        case "achievements":
          this.renderAchievements(area);
          break;
        case "settings":
          this.renderSettings(area);
          break;
      }

      this.updateTopBar();
      this.updateNavBadges();
      this.updateFooterStreak();
    }

    /* ================================================================
       SCHEDULING ENGINE
       ================================================================ */
    isScheduledFor(habit, date) {
      if (habit.archived) return false;
      if (habit.isBreakHabit) return true;
      const d = parseDate(date);
      const dow = dayOfWeek(date);
      const s = habit.schedule || { type: "daily" };
      switch (s.type) {
        case "daily":
          return true;
        case "weekdays":
          return dow < 5;
        case "weekends":
          return dow >= 5;
        case "weekly":
          return dow === (s.dayOfWeek ?? 0);
        case "monthly":
          return d.getDate() === (s.dayOfMonth ?? 1);
        case "custom":
          return (s.days || []).includes(dow);
        case "interval": {
          const diff = daysBetween(habit.createdAt, date);
          return diff >= 0 && diff % (s.interval || 1) === 0;
        }
        default:
          return true;
      }
    }
    getScheduledHabits(date) {
      return this.data.habits.filter(
        (h) => !h.archived && this.isScheduledFor(h, date)
      );
    }
    getHabitEntry(hid, date) {
      return (this.data.habitHistory[date] || {})[hid] || null;
    }
    setHabitEntry(hid, date, entry) {
      if (!this.data.habitHistory[date]) this.data.habitHistory[date] = {};
      this.data.habitHistory[date][hid] = entry;
      this.save();
    }

    /* ================================================================
       STREAK ENGINE
       ================================================================ */
    recalcAllStreaks() {
      this.data.habits.forEach((h) => {
        if (!h.isBreakHabit) this.calcStreak(h);
      });
      this.save();
    }
    calcStreak(habit) {
      let current = 0,
        longest = habit.longestStreak || 0,
        total = 0;
      let d = today();
      let entry = this.getHabitEntry(habit.id, d);
      if (!entry || !entry.completed) d = addDays(d, -1);
      let safe = 1500;
      while (safe-- > 0) {
        if (daysBetween(habit.createdAt, d) < 0) break;
        if (!this.isScheduledFor(habit, d)) {
          d = addDays(d, -1);
          continue;
        }
        const e = this.getHabitEntry(habit.id, d);
        if (e && e.completed) {
          current++;
          d = addDays(d, -1);
        } else break;
      }
      Object.keys(this.data.habitHistory).forEach((date) => {
        const e = this.data.habitHistory[date][habit.id];
        if (e && e.completed) total++;
      });
      habit.currentStreak = current;
      habit.longestStreak = Math.max(longest, current);
      habit.totalCompletions = total;
      if (current > this.data.lifetime.longestStreak)
        this.data.lifetime.longestStreak = current;
    }
    recalcBreakStreaks() {
      this.data.habits
        .filter((h) => h.isBreakHabit)
        .forEach((h) => {
          h.daysClean = h.lastRelapse
            ? Math.max(0, daysBetween(h.lastRelapse, today()))
            : Math.max(0, daysBetween(h.createdAt, today()));
          h.longestClean = Math.max(h.longestClean || 0, h.daysClean);
        });
      this.save();
    }

    /* ================================================================
       HABIT CRUD
       ================================================================ */
    createHabit(data) {
      const habit = {
        id: uid(),
        name: data.name,
        type: data.type || "yesno",
        category: data.category || "Health",
        priority: parseInt(data.priority) || 3,
        schedule: data.schedule || { type: "daily" },
        metricLabel: data.metricLabel || "",
        metricTarget: parseFloat(data.metricTarget) || 0,
        createdAt: today(),
        archived: false,
        isBreakHabit: data.isBreakHabit || false,
        chainId: null,
        chainOrder: 0,
        dependsOn: data.dependsOn || null,
        linkedGoalId: data.linkedGoalId || null,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        daysClean: 0,
        longestClean: 0,
        relapses: 0,
        lastRelapse: null,
        notes: data.notes || "",
      };
      this.data.habits.push(habit);
      this.save();
      this.checkAchievements();
      this.toast("Habit created!", "success");
      return habit;
    }
    updateHabit(id, data) {
      const h = this.data.habits.find((x) => x.id === id);
      if (h) {
        Object.assign(h, data);
        this.save();
        this.toast("Habit updated!", "success");
      }
    }
    deleteHabit(id) {
      this.data.habits = this.data.habits.filter((h) => h.id !== id);
      this.data.chains.forEach((c) => {
        c.habitIds = c.habitIds.filter((x) => x !== id);
      });
      this.save();
      this.toast("Habit deleted", "info");
    }
    archiveHabit(id) {
      const h = this.data.habits.find((x) => x.id === id);
      if (h) {
        h.archived = !h.archived;
        this.save();
        this.toast(h.archived ? "Archived" : "Unarchived", "info");
      }
    }
    resetHabit(id) {
      const h = this.data.habits.find((x) => x.id === id);
      if (!h) return;
      h.longestStreak = Math.max(h.longestStreak, h.currentStreak);
      h.currentStreak = 0;
      if (h.isBreakHabit) {
        h.daysClean = 0;
        h.lastRelapse = today();
        h.relapses = (h.relapses || 0) + 1;
      }
      this.save();
      this.unlockAchievement("comeback");
      this.toast("Habit reset", "info");
    }
    completeHabit(id, date, value) {
      date = date || today();
      const h = this.data.habits.find((x) => x.id === id);
      if (!h) return;
      const existing = this.getHabitEntry(id, date);
      if (existing && existing.completed) {
        this.setHabitEntry(id, date, {
          completed: false,
          value: 0,
          timeSpent: existing.timeSpent || 0,
        });
        this.data.lifetime.totalHabitsCompleted = Math.max(
          0,
          this.data.lifetime.totalHabitsCompleted - 1
        );
      } else {
        this.setHabitEntry(id, date, {
          completed: true,
          value: value || 1,
          timeSpent: (existing && existing.timeSpent) || 0,
          timestamp: Date.now(),
        });
        this.data.lifetime.totalHabitsCompleted++;
        if (new Date().getHours() >= 22)
          this.unlockAchievement("night_owl");
      }
      this.calcStreak(h);
      this.save();
      this.checkAchievements();
      this.checkPerfectDay(date);
      this.checkSpeedDemon(date);
    }
    updateMeasurable(id, date, value) {
      date = date || today();
      const h = this.data.habits.find((x) => x.id === id);
      if (!h) return;
      const prev = this.getHabitEntry(id, date);
      const wasCompleted = prev && prev.completed;
      const completed =
        h.metricTarget > 0 ? value >= h.metricTarget : value > 0;
      this.setHabitEntry(id, date, {
        completed,
        value: parseFloat(value) || 0,
        timeSpent: (prev && prev.timeSpent) || 0,
        timestamp: Date.now(),
      });
      if (completed && !wasCompleted) this.data.lifetime.totalHabitsCompleted++;
      else if (!completed && wasCompleted)
        this.data.lifetime.totalHabitsCompleted = Math.max(
          0,
          this.data.lifetime.totalHabitsCompleted - 1
        );
      this.calcStreak(h);
      this.save();
      this.checkAchievements();
      this.checkPerfectDay(date);
    }
    recordRelapse(id) {
      const h = this.data.habits.find((x) => x.id === id);
      if (!h || !h.isBreakHabit) return;
      h.longestClean = Math.max(h.longestClean || 0, h.daysClean);
      h.lastRelapse = today();
      h.relapses = (h.relapses || 0) + 1;
      h.daysClean = 0;
      this.save();
      this.toast("Relapse recorded. Stay strong! 💪", "warning");
    }
    checkPerfectDay(date) {
      const scheduled = this.getScheduledHabits(date).filter(
        (h) => !h.isBreakHabit
      );
      if (scheduled.length === 0) return;
      const allDone = scheduled.every((h) => {
        const e = this.getHabitEntry(h.id, date);
        return e && e.completed;
      });
      if (allDone) {
        this.data.lifetime.perfectDays =
          (this.data.lifetime.perfectDays || 0) + 1;
        this.save();
        this.unlockAchievement("perfect_day");
        this.checkAchievements();
        this.checkPerfectWeek(date);
        if (this.data.lifetime.perfectDays <= 2) this.confetti.launch(100);
      }
    }
    checkPerfectWeek(date) {
      for (let i = 0; i < 7; i++) {
        const d = addDays(date, -i);
        const sch = this.getScheduledHabits(d).filter(
          (h) => !h.isBreakHabit
        );
        if (sch.length === 0) continue;
        const allDone = sch.every((h) => {
          const e = this.getHabitEntry(h.id, d);
          return e && e.completed;
        });
        if (!allDone) return;
      }
      this.unlockAchievement("perfect_week");
    }
    checkSpeedDemon(date) {
      const { done } = this.getDailyCompletions(date);
      if (done >= 5) this.unlockAchievement("speed_demon");
    }

    /* ================================================================
       CHAINS
       ================================================================ */
    createChain(data) {
      const chain = {
        id: uid(),
        name: data.name,
        habitIds: data.habitIds || [],
        createdAt: today(),
      };
      this.data.chains.push(chain);
      chain.habitIds.forEach((hid, i) => {
        const h = this.data.habits.find((x) => x.id === hid);
        if (h) {
          h.chainId = chain.id;
          h.chainOrder = i;
        }
      });
      this.save();
      this.toast("Chain created!", "success");
    }
    isChainComplete(chainId, date) {
      const chain = this.data.chains.find((c) => c.id === chainId);
      if (!chain) return false;
      const result = chain.habitIds.every((hid) => {
        const e = this.getHabitEntry(hid, date || today());
        return e && e.completed;
      });
      if (result) this.unlockAchievement("chain_complete");
      return result;
    }

    /* ================================================================
       TASKS
       ================================================================ */
    createTask(data) {
      const task = {
        id: uid(),
        title: data.title,
        description: data.description || "",
        priority: parseInt(data.priority) || 3,
        dueDate: data.dueDate || "",
        completed: false,
        completedAt: null,
        linkedGoalId: data.linkedGoalId || null,
        createdAt: today(),
      };
      this.data.tasks.push(task);
      this.save();
      this.toast("Task created!", "success");
    }
    completeTask(id) {
      const t = this.data.tasks.find((x) => x.id === id);
      if (!t) return;
      t.completed = !t.completed;
      t.completedAt = t.completed ? today() : null;
      if (t.completed) this.data.lifetime.totalTasksCompleted++;
      else
        this.data.lifetime.totalTasksCompleted = Math.max(
          0,
          this.data.lifetime.totalTasksCompleted - 1
        );
      this.save();
      this.checkAchievements();
    }
    deleteTask(id) {
      this.data.tasks = this.data.tasks.filter((t) => t.id !== id);
      this.save();
      this.toast("Task deleted", "info");
    }
    getFilteredTasks(filter) {
      const t = today();
      switch (filter) {
        case "today":
          return this.data.tasks.filter(
            (tk) => tk.dueDate === t && !tk.completed
          );
        case "completed":
          return this.data.tasks.filter((tk) => tk.completed);
        case "pending":
          return this.data.tasks.filter((tk) => !tk.completed);
        case "high":
          return this.data.tasks.filter(
            (tk) => tk.priority >= 4 && !tk.completed
          );
        case "overdue":
          return this.data.tasks.filter(
            (tk) => !tk.completed && tk.dueDate && tk.dueDate < t
          );
        default:
          return this.data.tasks;
      }
    }

    /* ================================================================
       GOALS
       ================================================================ */
    createGoal(data) {
      const goal = {
        id: uid(),
        name: data.name,
        description: data.description || "",
        deadline: data.deadline || "",
        milestones: [],
        linkedHabitIds: data.linkedHabitIds || [],
        completed: false,
        completedAt: null,
        createdAt: today(),
      };
      this.data.goals.push(goal);
      this.save();
      this.checkAchievements();
      this.toast("Goal created!", "success");
    }
    addMilestone(goalId, name) {
      const g = this.data.goals.find((x) => x.id === goalId);
      if (!g) return;
      g.milestones.push({
        id: uid(),
        name,
        completed: false,
        completedAt: null,
      });
      this.save();
    }
    completeMilestone(goalId, msId) {
      const g = this.data.goals.find((x) => x.id === goalId);
      if (!g) return;
      const ms = g.milestones.find((m) => m.id === msId);
      if (ms) {
        ms.completed = !ms.completed;
        ms.completedAt = ms.completed ? today() : null;
      }
      this.save();
      this.checkAchievements();
    }
    completeGoal(id) {
      const g = this.data.goals.find((x) => x.id === id);
      if (!g) return;
      g.completed = !g.completed;
      g.completedAt = g.completed ? today() : null;
      if (g.completed) this.confetti.launch(150);
      this.save();
      this.checkAchievements();
    }
    deleteGoal(id) {
      this.data.goals = this.data.goals.filter((g) => g.id !== id);
      this.save();
      this.toast("Goal deleted", "info");
    }
    calcGoalProgress(goal) {
      let progress = 0,
        total = 0;
      if (goal.milestones.length > 0) {
        total += goal.milestones.length;
        progress += goal.milestones.filter((m) => m.completed).length;
      }
      if (goal.linkedHabitIds && goal.linkedHabitIds.length > 0) {
        goal.linkedHabitIds.forEach((hid) => {
          const h = this.data.habits.find((x) => x.id === hid);
          if (!h) return;
          let scheduled = 0,
            done = 0;
          for (let i = 0; i < 30; i++) {
            const d = addDays(today(), -i);
            if (this.isScheduledFor(h, d)) {
              scheduled++;
              const e = this.getHabitEntry(hid, d);
              if (e && e.completed) done++;
            }
          }
          if (scheduled > 0) {
            total++;
            progress += done / scheduled;
          }
        });
      }
      if (total === 0) return goal.completed ? 100 : 0;
      return Math.round((progress / total) * 100);
    }

    /* ================================================================
       TIMER
       ================================================================ */
    startTimer(habitId) {
      if (this.timerInterval) this.stopTimer();
      const h = this.data.habits.find((x) => x.id === habitId);
      if (!h) return;
      this.timerHabitId = habitId;
      this.timerElapsed = 0;
      this._pausedElapsed = 0;
      this.timerRunning = true;
      this.timerStart = Date.now();
      this.timerInterval = setInterval(() => this.tickTimer(), 1000);
      $("#timerFloat").classList.remove("hidden");
      $("#tfName").textContent = h.name;
      $("#tfPause").querySelector("span").textContent = "⏸";
      this.tickTimer();
    }
    tickTimer() {
      if (!this.timerRunning) return;
      this.timerElapsed =
        Math.floor((Date.now() - this.timerStart) / 1000) +
        (this._pausedElapsed || 0);
      const el = $("#tfTime");
      if (el) el.textContent = fmtTime(this.timerElapsed);
    }
    pauseTimer() {
      if (!this.timerInterval) return;
      if (this.timerRunning) {
        this.timerRunning = false;
        this._pausedElapsed = this.timerElapsed;
        $("#tfPause").querySelector("span").textContent = "▶";
      } else {
        this.timerRunning = true;
        this.timerStart = Date.now();
        $("#tfPause").querySelector("span").textContent = "⏸";
      }
    }
    stopTimer() {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.timerRunning = false;
      const elapsed = this.timerElapsed;
      const hid = this.timerHabitId;
      this._pausedElapsed = 0;
      if (hid && elapsed > 0) {
        const d = today();
        const existing = this.getHabitEntry(hid, d) || {};
        this.setHabitEntry(hid, d, {
          completed: true,
          value: elapsed,
          timeSpent: (existing.timeSpent || 0) + elapsed,
          timestamp: Date.now(),
        });
        this.data.lifetime.totalTimeSpent += elapsed;
        this.data.lifetime.totalHabitsCompleted++;
        const h = this.data.habits.find((x) => x.id === hid);
        if (h) this.calcStreak(h);
        this.save();
        this.checkAchievements();
        this.toast(`Timer stopped: ${fmtTime(elapsed)}`, "success");
      }
      this.timerHabitId = null;
      this.timerElapsed = 0;
      $("#timerFloat").classList.add("hidden");
      this.render();
    }

    /* ================================================================
       ANALYTICS ENGINE
       ================================================================ */
    getCompletionRate(days) {
      let scheduled = 0,
        done = 0;
      for (let i = 0; i < days; i++) {
        const d = addDays(today(), -i);
        this.data.habits
          .filter((h) => !h.archived && !h.isBreakHabit)
          .forEach((h) => {
            if (this.isScheduledFor(h, d)) {
              scheduled++;
              const e = this.getHabitEntry(h.id, d);
              if (e && e.completed) done++;
            }
          });
      }
      return scheduled > 0 ? Math.round((done / scheduled) * 100) : 0;
    }
    getProductivityScore(date) {
      const habits = this.data.habits.filter(
        (h) => !h.archived && !h.isBreakHabit
      );
      let score = 0,
        max = 0;
      habits.forEach((h) => {
        if (this.isScheduledFor(h, date)) {
          const weight = h.priority || 3;
          max += weight;
          const e = this.getHabitEntry(h.id, date);
          if (e && e.completed) score += weight;
        }
      });
      const tasks = this.data.tasks.filter((t) => t.completedAt === date);
      score += tasks.length * 2;
      max +=
        Math.max(
          this.data.tasks.filter((t) => t.dueDate === date).length,
          tasks.length
        ) * 2;
      return max > 0 ? Math.round((score / max) * 100) : 0;
    }
    getDailyCompletions(date) {
      let done = 0,
        total = 0;
      this.data.habits
        .filter((h) => !h.archived && !h.isBreakHabit)
        .forEach((h) => {
          if (this.isScheduledFor(h, date)) {
            total++;
            const e = this.getHabitEntry(h.id, date);
            if (e && e.completed) done++;
          }
        });
      return { done, total };
    }
    getCategoryStats(days) {
      days = days || 30;
      const cats = {};
      CATEGORIES.forEach((c) => (cats[c] = { scheduled: 0, completed: 0 }));
      for (let i = 0; i < days; i++) {
        const d = addDays(today(), -i);
        this.data.habits
          .filter((h) => !h.archived && !h.isBreakHabit)
          .forEach((h) => {
            if (this.isScheduledFor(h, d)) {
              const cat = h.category || "Health";
              if (!cats[cat]) cats[cat] = { scheduled: 0, completed: 0 };
              cats[cat].scheduled++;
              const e = this.getHabitEntry(h.id, d);
              if (e && e.completed) cats[cat].completed++;
            }
          });
      }
      return cats;
    }
    getHeatmapData(months) {
      months = months || 3;
      const data = {};
      const start = new Date();
      start.setMonth(start.getMonth() - months);
      start.setDate(1);
      for (
        let dt = new Date(start);
        dt <= new Date();
        dt.setDate(dt.getDate() + 1)
      ) {
        const ds = fmt(dt);
        const { done, total } = this.getDailyCompletions(ds);
        data[ds] = total > 0 ? done / total : 0;
      }
      return data;
    }
    getWeekdayFailureAnalysis() {
      const days = [0, 0, 0, 0, 0, 0, 0],
        missed = [0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 90; i++) {
        const d = addDays(today(), -i);
        const dow = dayOfWeek(d);
        this.data.habits
          .filter((h) => !h.archived && !h.isBreakHabit)
          .forEach((h) => {
            if (this.isScheduledFor(h, d)) {
              days[dow]++;
              const e = this.getHabitEntry(h.id, d);
              if (!e || !e.completed) missed[dow]++;
            }
          });
      }
      return days.map((t, i) => ({
        day: dayNameFull(i),
        dayShort: dayNameFull(i).slice(0, 3),
        total: t,
        missed: missed[i],
        rate: t > 0 ? Math.round((missed[i] / t) * 100) : 0,
      }));
    }
    getHabitDifficulty(habit) {
      let scheduled = 0,
        missed = 0;
      for (let i = 0; i < 30; i++) {
        const d = addDays(today(), -i);
        if (this.isScheduledFor(habit, d)) {
          scheduled++;
          const e = this.getHabitEntry(habit.id, d);
          if (!e || !e.completed) missed++;
        }
      }
      return scheduled > 0 ? Math.round((missed / scheduled) * 100) : 0;
    }
    getHabitMomentum(habit) {
      const sf = Math.min(habit.currentStreak / 30, 1) * 50;
      let recent = 0,
        rt = 0;
      for (let i = 0; i < 7; i++) {
        const d = addDays(today(), -i);
        if (this.isScheduledFor(habit, d)) {
          rt++;
          const e = this.getHabitEntry(habit.id, d);
          if (e && e.completed) recent++;
        }
      }
      return Math.round(sf + (rt > 0 ? (recent / rt) * 50 : 0));
    }
    getHabitConsistency(habit, days) {
      days = days || 30;
      let scheduled = 0,
        done = 0;
      for (let i = 0; i < days; i++) {
        const d = addDays(today(), -i);
        if (this.isScheduledFor(habit, d)) {
          scheduled++;
          const e = this.getHabitEntry(habit.id, d);
          if (e && e.completed) done++;
        }
      }
      return scheduled > 0 ? Math.round((done / scheduled) * 100) : 0;
    }
    getHabitHealthScore(habit) {
      const m = this.getHabitMomentum(habit);
      const c = this.getHabitConsistency(habit, 14);
      const sb = Math.min(habit.currentStreak * 2, 20);
      return clamp(Math.round(m * 0.4 + c * 0.4 + sb), 0, 100);
    }
    getBestWorstHabits() {
      const habits = this.data.habits.filter(
        (h) => !h.archived && !h.isBreakHabit
      );
      const scores = habits.map((h) => {
        let s = 0,
          t = 0;
        for (let i = 0; i < 30; i++) {
          const d = addDays(today(), -i);
          if (this.isScheduledFor(h, d)) {
            t++;
            const e = this.getHabitEntry(h.id, d);
            if (e && e.completed) s++;
          }
        }
        return { habit: h, rate: t > 0 ? Math.round((s / t) * 100) : 0 };
      });
      scores.sort((a, b) => b.rate - a.rate);
      return { best: scores.slice(0, 5), worst: scores.slice(-5).reverse() };
    }
    getTimeInvestment() {
      const cats = {};
      Object.keys(this.data.habitHistory).forEach((date) => {
        Object.keys(this.data.habitHistory[date]).forEach((hid) => {
          const entry = this.data.habitHistory[date][hid];
          const h = this.data.habits.find((x) => x.id === hid);
          if (h && h.type === "timer" && entry.timeSpent) {
            const cat = h.category || "Other";
            cats[cat] = (cats[cat] || 0) + entry.timeSpent;
          }
        });
      });
      return cats;
    }
    getWeeklyProductivityScores() {
      const scores = [];
      for (let i = 6; i >= 0; i--) {
        const d = addDays(today(), -i);
        scores.push({
          date: d,
          day: dayName(d),
          score: this.getProductivityScore(d),
        });
      }
      return scores;
    }
    getMonthlyTrend() {
      const data = [];
      for (let i = 29; i >= 0; i--) {
        const d = addDays(today(), -i);
        data.push({ date: d, score: this.getProductivityScore(d) });
      }
      return data;
    }
    getHabitTrend(habitId, days) {
      days = days || 30;
      const data = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = addDays(today(), -i);
        const e = this.getHabitEntry(habitId, d);
        data.push({
          date: d,
          completed: e ? e.completed : false,
          value: e ? e.value || 0 : 0,
          timeSpent: e ? e.timeSpent || 0 : 0,
        });
      }
      return data;
    }
    getHabitWeekdayPerformance(habitId) {
      const perf = Array.from({ length: 7 }, () => ({ total: 0, done: 0 }));
      for (let i = 0; i < 90; i++) {
        const d = addDays(today(), -i);
        const h = this.data.habits.find((x) => x.id === habitId);
        if (!h) continue;
        if (this.isScheduledFor(h, d)) {
          const dow = dayOfWeek(d);
          perf[dow].total++;
          const e = this.getHabitEntry(habitId, d);
          if (e && e.completed) perf[dow].done++;
        }
      }
      return perf.map((p, i) => ({
        day: dayNameFull(i),
        rate: p.total > 0 ? Math.round((p.done / p.total) * 100) : 0,
      }));
    }
    getHabitMonthlyComparison(habitId) {
      const months = [];
      for (let m = 2; m >= 0; m--) {
        const dt = new Date();
        dt.setMonth(dt.getMonth() - m);
        const year = dt.getFullYear(),
          month = dt.getMonth();
        const dim = new Date(year, month + 1, 0).getDate();
        let scheduled = 0,
          done = 0;
        const h = this.data.habits.find((x) => x.id === habitId);
        if (!h) continue;
        for (let day = 1; day <= dim; day++) {
          const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          if (new Date(ds) > new Date()) break;
          if (this.isScheduledFor(h, ds)) {
            scheduled++;
            const e = this.getHabitEntry(habitId, ds);
            if (e && e.completed) done++;
          }
        }
        months.push({
          label: `${monthName(month)} ${year}`,
          rate: scheduled > 0 ? Math.round((done / scheduled) * 100) : 0,
          done,
          scheduled,
        });
      }
      return months;
    }
    getHabitCalendarData(habitId) {
      const data = {};
      const h = this.data.habits.find((x) => x.id === habitId);
      if (!h) return data;
      for (let i = 0; i < 90; i++) {
        const d = addDays(today(), -i);
        if (this.isScheduledFor(h, d)) {
          const e = this.getHabitEntry(habitId, d);
          data[d] = e && e.completed ? 1 : -1;
        }
      }
      return data;
    }
    getCorrelationData() {
      const habits = this.data.habits.filter(
        (h) => !h.archived && !h.isBreakHabit
      );
      if (habits.length < 2) return [];
      const correlations = [];
      for (let i = 0; i < habits.length; i++) {
        for (let j = i + 1; j < habits.length; j++) {
          const h1 = habits[i],
            h2 = habits[j];
          let both = 0,
            h1Only = 0,
            h2Only = 0,
            neither = 0;
          for (let dd = 0; dd < 30; dd++) {
            const date = addDays(today(), -dd);
            const s1 = this.isScheduledFor(h1, date),
              s2 = this.isScheduledFor(h2, date);
            if (!s1 || !s2) continue;
            const e1 = this.getHabitEntry(h1.id, date),
              e2 = this.getHabitEntry(h2.id, date);
            const d1 = e1 && e1.completed,
              d2 = e2 && e2.completed;
            if (d1 && d2) both++;
            else if (d1) h1Only++;
            else if (d2) h2Only++;
            else neither++;
          }
          const total = both + h1Only + h2Only + neither;
          if (total > 5) {
            const corr =
              total > 0 ? Math.round(((both + neither) / total) * 100) : 0;
            correlations.push({
              h1: h1.name,
              h2: h2.name,
              correlation: corr,
              both,
              total,
            });
          }
        }
      }
      correlations.sort((a, b) => b.correlation - a.correlation);
      return correlations.slice(0, 10);
    }

    /* ================================================================
       INSIGHTS ENGINE
       ================================================================ */
    generateInsights() {
      const insights = [];
      const failure = this.getWeekdayFailureAnalysis();
      const worstDay = failure.reduce((a, b) =>
        a.rate > b.rate && a.total > 3 ? a : b
      );
      if (worstDay.rate > 30 && worstDay.total > 3)
        insights.push({
          icon: "📉",
          title: "Weak Day Detected",
          text: `Most habits missed on ${worstDay.day}s (${worstDay.rate}% miss rate).`,
          type: "warning",
        });
      const bestDay = failure.reduce((a, b) =>
        a.rate < b.rate && a.total > 0 ? a : b
      );
      if (bestDay.total > 0)
        insights.push({
          icon: "📈",
          title: "Strongest Day",
          text: `${bestDay.day} is your best day (${bestDay.rate}% miss rate).`,
          type: "positive",
        });
      const catStats = this.getCategoryStats();
      let bestCat = null,
        bestCatRate = 0;
      Object.entries(catStats).forEach(([cat, s]) => {
        if (s.scheduled > 5) {
          const rate = Math.round((s.completed / s.scheduled) * 100);
          if (rate > bestCatRate) {
            bestCatRate = rate;
            bestCat = cat;
          }
        }
      });
      if (bestCat)
        insights.push({
          icon: "🏆",
          title: "Top Category",
          text: `${bestCat} at ${bestCatRate}% completion.`,
          type: "positive",
        });
      const { best, worst } = this.getBestWorstHabits();
      if (worst.length > 0 && worst[0].rate < 30)
        insights.push({
          icon: "⚠️",
          title: "Struggling Habit",
          text: `"${worst[0].habit.name}" at ${worst[0].rate}%. Consider simplifying.`,
          type: "warning",
        });
      if (best.length > 0 && best[0].rate >= 90)
        insights.push({
          icon: "⭐",
          title: "Star Habit",
          text: `"${best[0].habit.name}" at ${best[0].rate}%. Amazing!`,
          type: "positive",
        });
      const weekRate = this.getCompletionRate(7);
      const monthRate = this.getCompletionRate(30);
      if (weekRate < monthRate - 10)
        insights.push({
          icon: "📉",
          title: "Recent Decline",
          text: `Weekly (${weekRate}%) below monthly (${monthRate}%).`,
          type: "warning",
        });
      else if (weekRate > monthRate + 10)
        insights.push({
          icon: "🚀",
          title: "Momentum Building",
          text: `Weekly (${weekRate}%) above monthly (${monthRate}%).`,
          type: "positive",
        });
      this.data.habits
        .filter((h) => !h.archived && h.currentStreak >= 7)
        .forEach((h) => {
          insights.push({
            icon: "🔥",
            title: `Streak: ${h.name}`,
            text: `${h.currentStreak}-day streak! Keep going.`,
            type: "positive",
          });
        });
      this.data.habits
        .filter((h) => h.isBreakHabit && h.daysClean >= 7)
        .forEach((h) => {
          insights.push({
            icon: "🛡️",
            title: `Clean: ${h.name}`,
            text: `${h.daysClean} days clean!`,
            type: "positive",
          });
        });
      const overdue = this.getFilteredTasks("overdue");
      if (overdue.length > 0)
        insights.push({
          icon: "⏰",
          title: "Overdue Tasks",
          text: `${overdue.length} overdue task(s).`,
          type: "danger",
        });
      const correlations = this.getCorrelationData();
      if (correlations.length > 0 && correlations[0].correlation >= 80)
        insights.push({
          icon: "🔗",
          title: "Strong Correlation",
          text: `"${correlations[0].h1}" and "${correlations[0].h2}" done together ${correlations[0].correlation}%.`,
          type: "info",
        });
      if (insights.length === 0)
        insights.push({
          icon: "💡",
          title: "Get Started",
          text: "Create habits and tasks for personalized insights!",
          type: "info",
        });
      return insights;
    }
    generateRecommendations() {
      const recs = [];
      this.data.habits
        .filter((h) => !h.archived && !h.isBreakHabit)
        .forEach((h) => {
          const diff = this.getHabitDifficulty(h);
          if (diff > 70)
            recs.push({
              icon: "💡",
              title: `Simplify "${h.name}"`,
              text: `${diff}% difficulty. Try a lower target or less frequent schedule.`,
            });
        });
      const failure = this.getWeekdayFailureAnalysis();
      failure.forEach((f) => {
        if (f.rate > 50 && f.total > 5)
          recs.push({
            icon: "📅",
            title: `Lighten ${f.day}s`,
            text: `${f.rate}% miss rate. Reduce schedule on ${f.day}s.`,
          });
      });
      const usedCats = new Set(
        this.data.habits.filter((h) => !h.archived).map((h) => h.category)
      );
      CATEGORIES.forEach((cat) => {
        if (!usedCats.has(cat))
          recs.push({
            icon: "🌱",
            title: `Explore ${cat}`,
            text: `No ${cat} habits yet. Consider adding one.`,
          });
      });
      return recs;
    }
    generateWeeklyReport() {
      const r = {
        period: "Last 7 Days",
        completionRate: this.getCompletionRate(7),
        habits: { completed: 0, scheduled: 0 },
        tasks: { completed: 0 },
        bestHabit: null,
        worstHabit: null,
        streakMilestones: [],
      };
      for (let i = 0; i < 7; i++) {
        const d = addDays(today(), -i);
        const { done, total } = this.getDailyCompletions(d);
        r.habits.completed += done;
        r.habits.scheduled += total;
      }
      r.tasks.completed = this.data.tasks.filter(
        (t) => t.completedAt && daysBetween(t.completedAt, today()) <= 7
      ).length;
      const { best, worst } = this.getBestWorstHabits();
      if (best.length)
        r.bestHabit = { name: best[0].habit.name, rate: best[0].rate };
      if (worst.length)
        r.worstHabit = { name: worst[0].habit.name, rate: worst[0].rate };
      this.data.habits
        .filter((h) => !h.archived)
        .forEach((h) => {
          if ([7, 14, 21, 30, 50, 100].includes(h.currentStreak))
            r.streakMilestones.push({
              name: h.name,
              streak: h.currentStreak,
            });
        });
      return r;
    }
    generateMonthlyReport() {
      const r = {
        period: "Last 30 Days",
        completionRate: this.getCompletionRate(30),
        habits: { completed: 0, scheduled: 0 },
        tasks: { completed: 0 },
        bestHabit: null,
        worstHabit: null,
        categoryBreakdown: this.getCategoryStats(30),
      };
      for (let i = 0; i < 30; i++) {
        const d = addDays(today(), -i);
        const { done, total } = this.getDailyCompletions(d);
        r.habits.completed += done;
        r.habits.scheduled += total;
      }
      r.tasks.completed = this.data.tasks.filter(
        (t) => t.completedAt && daysBetween(t.completedAt, today()) <= 30
      ).length;
      const { best, worst } = this.getBestWorstHabits();
      if (best.length)
        r.bestHabit = { name: best[0].habit.name, rate: best[0].rate };
      if (worst.length)
        r.worstHabit = { name: worst[0].habit.name, rate: worst[0].rate };
      return r;
    }

    /* ================================================================
       ACHIEVEMENTS
       ================================================================ */
    checkAchievements() {
      ACHIEVEMENTS.forEach((a) => {
        if (
          !this.data.unlockedAchievements.includes(a.id) &&
          a.check(this.data)
        )
          this.unlockAchievement(a.id);
      });
    }
    unlockAchievement(id) {
      if (this.data.unlockedAchievements.includes(id)) return;
      this.data.unlockedAchievements.push(id);
      this.save();
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) this.showAchievementPopup(a);
    }
    showAchievementPopup(a) {
      $("#achieveIcon").textContent = a.icon;
      $("#achieveName").textContent = a.name;
      $("#achieveDesc").textContent = a.desc;
      const el = $("#achievePopup");
      el.classList.remove("hidden");
      this.confetti.launch(80);
      setTimeout(() => el.classList.add("hidden"), 4500);
    }

    /* ================================================================
       DATA EXPORT / IMPORT
       ================================================================ */
    exportJSON() {
      const blob = new Blob([JSON.stringify(this.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Tracklytics_backup_${today()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.unlockAchievement("data_backup");
      this.toast("Data exported!", "success");
    }
    importJSON(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          const def = defaultData();
          this.data = {
            ...def,
            ...imported,
            settings: { ...def.settings, ...(imported.settings || {}) },
            lifetime: { ...def.lifetime, ...(imported.lifetime || {}) },
          };
          this.save();
          this.toast("Data imported!", "success");
          this.recalcAllStreaks();
          this.recalcBreakStreaks();
          this.render();
        } catch (err) {
          this.toast("Import failed: Invalid JSON", "error");
        }
      };
      reader.readAsText(file);
    }
    exportCSV() {
      let csv =
        "Name,Type,Category,Priority,Current Streak,Longest Streak,Total Completions,Momentum,Difficulty,Health Score,Schedule,Created\n";
      this.data.habits.forEach((h) => {
        csv += `"${h.name}","${h.type}","${h.category}",${h.priority},${h.currentStreak},${h.longestStreak},${h.totalCompletions},${this.getHabitMomentum(h)},${this.getHabitDifficulty(h)},${this.getHabitHealthScore(h)},"${h.schedule?.type || "daily"}","${h.createdAt}"\n`;
      });
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Tracklytics_habits_${today()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      this.toast("CSV exported!", "success");
    }
    printReport() {
      window.print();
    }

    /* ================================================================
       MODAL / TOAST / CONFIRM
       ================================================================ */
    openModal(title, bodyHTML, footerHTML, icon) {
      $("#modalTitle").textContent = title;
      $("#modalIcon").textContent = icon || "";
      $("#modalBody").innerHTML = bodyHTML;
      $("#modalFooter").innerHTML = footerHTML || "";
      $("#modalOverlay").classList.remove("hidden");
    }
    closeModal() {
      $("#modalOverlay").classList.add("hidden");
    }
    toast(msg, type) {
      type = type || "info";
      const el = document.createElement("div");
      el.className = `toast toast-${type}`;
      el.innerHTML = `<span class="toast-icon"></span><span>${escHtml(msg)}</span>`;
      $("#toastContainer").appendChild(el);
      setTimeout(() => el.remove(), 3500);
    }
    confirm(title, message, cb, icon) {
      $("#confirmTitle").textContent = title;
      $("#confirmMessage").textContent = message;
      $("#confirmIcon").textContent = icon || "⚠️";
      this.confirmCb = cb;
      $("#confirmDialog").classList.remove("hidden");
    }

    /* ================================================================
       QUICK ADD
       ================================================================ */
    openQuickAdd() {
      const body = `
        <div class="tabs" id="qaTabBar">
          <button class="tab-btn active" data-qa="habit">🔄 Habit</button>
          <button class="tab-btn" data-qa="task">✅ Task</button>
          <button class="tab-btn" data-qa="goal">🎯 Goal</button>
        </div>
        <div id="qaContent">${this.qaHabitForm()}</div>`;
      this.openModal("Quick Add", body, "", "＋");
      $$("[data-qa]", $("#modalBody")).forEach((btn) => {
        btn.addEventListener("click", () => {
          $$("[data-qa]", $("#modalBody")).forEach((b) =>
            b.classList.remove("active")
          );
          btn.classList.add("active");
          const c = $("#qaContent");
          if (btn.dataset.qa === "habit") c.innerHTML = this.qaHabitForm();
          else if (btn.dataset.qa === "task") c.innerHTML = this.qaTaskForm();
          else c.innerHTML = this.qaGoalForm();
          this.bindQA(btn.dataset.qa);
        });
      });
      this.bindQA("habit");
    }
    qaHabitForm() {
      return `<form id="qaForm">
        <div class="form-group"><label>Name</label><input name="name" required placeholder="e.g., Meditate"></div>
        <div class="form-row"><div class="form-group"><label>Type</label><select name="type" id="qaHT"><option value="yesno">Yes/No</option><option value="measurable">Measurable</option><option value="timer">Timer</option></select></div>
        <div class="form-group"><label>Category</label><select name="category">${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("")}</select></div></div>
        <div id="qaMetric" class="hidden"><div class="form-row"><div class="form-group"><label>Metric</label><input name="metricLabel" placeholder="steps, pages"></div><div class="form-group"><label>Target</label><input name="metricTarget" type="number" placeholder="10000"></div></div></div>
        <div class="form-row"><div class="form-group"><label>Priority</label><select name="priority">${PRIORITIES.map((p) => `<option value="${p.val}" ${p.val === 3 ? "selected" : ""}>${p.label}</option>`).join("")}</select></div>
        <div class="form-group"><label>Schedule</label><select name="scheduleType" id="qaST"><option value="daily">Daily</option><option value="weekdays">Weekdays</option><option value="weekends">Weekends</option><option value="custom">Custom Days</option><option value="interval">Every X Days</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div></div>
        <div id="qaCD" class="hidden form-group"><label>Days</label><div class="day-selector">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => `<button type="button" class="day-btn" data-day="${i}">${d}</button>`).join("")}</div></div>
        <div id="qaIV" class="hidden form-group"><label>Every X Days</label><input name="interval" type="number" min="2" value="2"></div>
        <div class="form-group"><label class="checkbox-label"><input type="checkbox" name="isBreakHabit"> Break/Quit habit (track days clean)</label></div>
        <div class="form-group"><label>Link to Goal</label><select name="linkedGoalId"><option value="">None</option>${this.data.goals.filter((g) => !g.completed).map((g) => `<option value="${g.id}">${escHtml(g.name)}</option>`).join("")}</select></div>
        <div class="form-group"><label>Use Template</label><select id="qaTemplate"><option value="">— Select —</option>${HABIT_TEMPLATES.map((t, i) => `<option value="${i}">${t.name} (${t.category})</option>`).join("")}</select></div>
        <button type="submit" class="btn btn-primary btn-block">Create Habit</button></form>`;
    }
    qaTaskForm() {
      return `<form id="qaForm">
        <div class="form-group"><label>Title</label><input name="title" required placeholder="e.g., Buy groceries"></div>
        <div class="form-group"><label>Description</label><textarea name="description" rows="2" placeholder="Details..."></textarea></div>
        <div class="form-row"><div class="form-group"><label>Priority</label><select name="priority">${PRIORITIES.map((p) => `<option value="${p.val}" ${p.val === 3 ? "selected" : ""}>${p.label}</option>`).join("")}</select></div>
        <div class="form-group"><label>Due Date</label><input name="dueDate" type="date"></div></div>
        <div class="form-group"><label>Link to Goal</label><select name="linkedGoalId"><option value="">None</option>${this.data.goals.filter((g) => !g.completed).map((g) => `<option value="${g.id}">${escHtml(g.name)}</option>`).join("")}</select></div>
        <button type="submit" class="btn btn-primary btn-block">Create Task</button></form>`;
    }
    qaGoalForm() {
      return `<form id="qaForm">
        <div class="form-group"><label>Name</label><input name="name" required placeholder="e.g., Run a marathon"></div>
        <div class="form-group"><label>Description</label><textarea name="description" rows="2"></textarea></div>
        <div class="form-group"><label>Deadline</label><input name="deadline" type="date"></div>
        <div class="form-group"><label>Link Habits</label><div class="list-gap">${this.data.habits.filter((h) => !h.archived && !h.isBreakHabit).map((h) => `<label class="checkbox-label"><input type="checkbox" name="linkedHabitIds" value="${h.id}"> ${escHtml(h.name)}</label>`).join("")}</div></div>
        <button type="submit" class="btn btn-primary btn-block">Create Goal</button></form>`;
    }
    bindQA(type) {
      const form = $("#qaForm");
      if (!form) return;
      if (type === "habit") {
        const ts = $("#qaHT"),
          ss = $("#qaST"),
          tpl = $("#qaTemplate");
        if (ts)
          ts.addEventListener("change", () => {
            const m = $("#qaMetric");
            if (m) m.classList.toggle("hidden", ts.value !== "measurable");
          });
        if (ss)
          ss.addEventListener("change", () => {
            const cd = $("#qaCD"),
              iv = $("#qaIV");
            if (cd) cd.classList.toggle("hidden", ss.value !== "custom");
            if (iv) iv.classList.toggle("hidden", ss.value !== "interval");
          });
        $$(".day-btn", form).forEach((btn) =>
          btn.addEventListener("click", () => btn.classList.toggle("selected"))
        );
        if (tpl)
          tpl.addEventListener("change", () => {
            const idx = parseInt(tpl.value);
            if (isNaN(idx)) return;
            const t = HABIT_TEMPLATES[idx];
            form.querySelector("[name=name]").value = t.name;
            form.querySelector("[name=type]").value = t.type;
            form.querySelector("[name=category]").value = t.category;
            form.querySelector("[name=priority]").value = t.priority;
            form.querySelector("[name=scheduleType]").value = t.schedule.type;
            if (t.metricLabel) {
              form.querySelector("[name=metricLabel]").value = t.metricLabel;
              form.querySelector("[name=metricTarget]").value = t.metricTarget;
              const m = $("#qaMetric");
              if (m) m.classList.remove("hidden");
            }
            if (t.isBreakHabit)
              form.querySelector("[name=isBreakHabit]").checked = true;
            // Trigger type change
            const ht = $("#qaHT");
            if (ht) ht.dispatchEvent(new Event("change"));
          });
      }
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        if (type === "habit") {
          const schedule = { type: fd.get("scheduleType") };
          if (schedule.type === "custom")
            schedule.days = $$(".day-btn.selected", form).map((b) =>
              parseInt(b.dataset.day)
            );
          if (schedule.type === "interval")
            schedule.interval = parseInt(fd.get("interval")) || 2;
          this.createHabit({
            name: fd.get("name"),
            type: fd.get("type"),
            category: fd.get("category"),
            priority: fd.get("priority"),
            schedule,
            metricLabel: fd.get("metricLabel") || "",
            metricTarget: fd.get("metricTarget") || 0,
            isBreakHabit: form.querySelector("[name=isBreakHabit]").checked,
            linkedGoalId: fd.get("linkedGoalId") || null,
          });
        } else if (type === "task") {
          this.createTask({
            title: fd.get("title"),
            description: fd.get("description"),
            priority: fd.get("priority"),
            dueDate: fd.get("dueDate"),
            linkedGoalId: fd.get("linkedGoalId") || null,
          });
        } else {
          this.createGoal({
            name: fd.get("name"),
            description: fd.get("description"),
            deadline: fd.get("deadline"),
            linkedHabitIds: $$("[name=linkedHabitIds]:checked", form).map(
              (c) => c.value
            ),
          });
        }
        this.closeModal();
        this.render();
      });
    }

    /* ================================================================
       SHARED RENDER HELPERS
       ================================================================ */
    renderHabitItemHTML(h, date, isDone, depMet) {
      const sparkData = [];
      for (let i = 13; i >= 0; i--) {
        const d = addDays(date, -i);
        const e = this.getHabitEntry(h.id, d);
        sparkData.push(e && e.completed ? 1 : 0);
      }
      let typeInfo = "";
      if (h.type === "measurable") {
        const entry = this.getHabitEntry(h.id, date);
        const val = entry ? entry.value || 0 : 0;
        typeInfo = `<div class="measure-input"><input type="number" class="meas-val" data-hid="${h.id}" value="${val}" placeholder="0" min="0" step="any" ${!depMet ? "disabled" : ""}><span class="measure-label">${escHtml(h.metricLabel || "units")}${h.metricTarget ? ` / ${h.metricTarget}` : ""}</span></div>`;
      } else if (h.type === "timer") {
        const entry = this.getHabitEntry(h.id, date);
        const ts = entry ? entry.timeSpent || 0 : 0;
        typeInfo = `<div class="flex items-center gap-8 mt-4"><button class="btn btn-xs btn-secondary" onclick="app.startTimer('${h.id}')" ${!depMet ? "disabled" : ""}>▶ Start Timer</button><span class="text-xs text-muted">${ts > 0 ? fmtTimeMini(ts) : "—"}</span></div>`;
      }
      const catColor = COLORS_CAT[h.category] || "#888";
      return `<div class="habit-item ${isDone ? "completed" : ""}" data-hid="${h.id}">
        ${h.type === "yesno" ? `<div class="habit-check ${isDone ? "checked" : ""}" data-hid="${h.id}" data-date="${date}" ${!depMet ? 'style="opacity:0.3;pointer-events:none"' : ""}>${isDone ? "✓" : ""}</div>` : ""}
        <div class="priority-dot priority-${h.priority}"></div>
        <div class="habit-info">
          <div class="habit-name"><span class="habit-name-link" onclick="app.openHabitDetail('${h.id}')">${escHtml(h.name)}</span> ${h.currentStreak > 0 ? `<span class="streak-badge"><span class="streak-fire-anim">🔥</span>${h.currentStreak}</span>` : ""}</div>
          <div class="habit-meta"><span class="category-tag" style="border-color:${catColor};color:${catColor}">${h.category}</span><span>${h.schedule?.type || "daily"}</span><span>Best: ${h.longestStreak}</span>${!depMet ? '<span class="text-red">⚠ Blocked</span>' : ""}</div>
          ${typeInfo}
        </div>
        <div style="margin:0 6px;flex-shrink:0">${SVG.sparkline(sparkData, 80, 22, catColor)}</div>
        <div class="habit-actions">
          <button class="h-act-btn" title="Details" onclick="app.openHabitDetail('${h.id}')">📊</button>
          <button class="h-act-btn" title="Edit" onclick="app.openEditHabit('${h.id}')">✏️</button>
          <button class="h-act-btn" title="Archive" onclick="app.archiveHabit('${h.id}');app.render()">📦</button>
        </div>
      </div>`;
    }
    renderTaskItemHTML(t) {
      const overdue = !t.completed && t.dueDate && t.dueDate < today();
      return `<div class="task-item ${t.completed ? "completed" : ""} ${overdue ? "overdue" : ""}">
        <div class="habit-check ${t.completed ? "checked" : ""}" onclick="app.completeTask('${t.id}');app.render()">${t.completed ? "✓" : ""}</div>
        <div class="priority-dot priority-${t.priority}"></div>
        <div class="habit-info"><div class="task-title">${escHtml(t.title)}</div>${t.description ? `<div class="task-desc">${escHtml(t.description)}</div>` : ""}<div class="task-meta"><span>${PRIORITIES[t.priority - 1]?.label || "Medium"}</span>${t.dueDate ? `<span ${overdue ? 'class="text-red"' : ""}>${overdue ? "⚠ " : ""}${t.dueDate}</span>` : ""}</div></div>
        <div class="habit-actions" style="opacity:1;transform:none"><button class="h-act-btn" onclick="app.confirm('Delete Task','Delete this task permanently?',()=>{app.deleteTask('${t.id}');app.render()},'🗑️')">🗑️</button></div>
      </div>`;
    }
    bindHabitActions(container, date) {
      $$(".habit-check[data-hid]", container).forEach((el) => {
        el.addEventListener("click", () => {
          this.completeHabit(el.dataset.hid, el.dataset.date);
          this.render();
        });
      });
      $$(".meas-val", container).forEach((el) => {
        el.addEventListener("change", () => {
          this.updateMeasurable(
            el.dataset.hid,
            date,
            parseFloat(el.value) || 0
          );
          this.render();
        });
      });
    }

    /* ================================================================
       RENDER: DASHBOARD
       ================================================================ */
    renderDashboard(area) {
      const d = today();
      const scheduled = this.getScheduledHabits(d);
      const regularH = scheduled.filter((h) => !h.isBreakHabit);
      const breakH = scheduled.filter((h) => h.isBreakHabit);
      const { done, total } = this.getDailyCompletions(d);
      const todayScore = this.getProductivityScore(d);
      const weekRate = this.getCompletionRate(7);
      const topStreak = this.data.habits.reduce(
        (m, h) => Math.max(m, h.currentStreak || 0),
        0
      );
      const todayTasks = this.data.tasks.filter(
        (t) => !t.completed && t.dueDate === d
      );
      const overdue = this.getFilteredTasks("overdue");
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const quote = QUOTES[hashStr(d) % QUOTES.length];
      const hr = new Date().getHours();
      const greeting =
        hr < 12 ? "morning" : hr < 17 ? "afternoon" : "evening";

      let html = `<div class="mb-24">
        <h2 class="fw-900" style="font-size:1.6rem">Good ${greeting}! 👋</h2>
        <p class="text-muted mt-4">${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        ${this.data.settings.showQuotes ? `<div class="quote-card mt-16"><p class="quote-text">"${quote.text}"</p><p class="quote-author">— ${quote.author}</p></div>` : ""}
      </div>

      <div class="stats-row anim-stat">
        <div class="stat-card"><div class="stat-val">${done}<span class="text-muted" style="font-size:0.9rem">/${total}</span></div><div class="stat-label">Today's Habits</div></div>
        <div class="stat-card">${SVG.progressRing(todayScore, 80, todayScore >= 70 ? "var(--green)" : todayScore >= 40 ? "var(--yellow)" : "var(--red)", "Score")}</div>
        <div class="stat-card"><div class="stat-val">${weekRate}%</div><div class="stat-label">Weekly Rate</div></div>
        <div class="stat-card"><div class="stat-val"><span class="streak-fire-anim">🔥</span> ${topStreak}</div><div class="stat-label">Top Streak</div></div>
        <div class="stat-card"><div class="stat-val">${todayTasks.length}</div><div class="stat-label">Tasks Due</div></div>
        <div class="stat-card"><div class="stat-val text-red">${overdue.length}</div><div class="stat-label">Overdue</div></div>
      </div>

      <div class="card mb-24">
        <div class="card-header"><h3>Daily Progress</h3><span class="fw-800">${pct}%</span></div>
        <div class="progress-bar" style="height:14px;border-radius:7px"><div class="progress-fill" style="width:${pct}%;border-radius:7px;background:${pct >= 80 ? "var(--green)" : pct >= 50 ? "linear-gradient(90deg,var(--yellow),var(--green))" : "linear-gradient(90deg,var(--red),var(--yellow))"}"></div></div>
      </div>`;

      // Today's habits
      html += `<div class="section-header"><h2>Today's Habits</h2><span class="text-muted text-sm">${done} of ${total} completed</span></div><div class="list-gap anim-stagger mb-24">`;
      if (regularH.length === 0)
        html += `<div class="empty-state"><span class="empty-icon">🌅</span><h3>No habits scheduled</h3><p>Create a habit to begin tracking</p><button class="btn btn-primary" onclick="app.openQuickAdd()">+ New Habit</button></div>`;
      regularH.forEach((h) => {
        const entry = this.getHabitEntry(h.id, d);
        const isDone = entry && entry.completed;
        const depMet =
          !h.dependsOn ||
          (this.getHabitEntry(h.dependsOn, d) || {}).completed;
        html += this.renderHabitItemHTML(h, d, isDone, depMet);
      });
      html += `</div>`;

      // Break habits
      if (breakH.length > 0) {
        html += `<div class="section-header"><h2>Break Habits</h2></div><div class="list-gap anim-stagger mb-24">`;
        breakH.forEach((h) => {
          html += `<div class="habit-item"><div class="priority-dot priority-${h.priority}"></div><div class="habit-info"><div class="habit-name">🚫 ${escHtml(h.name)}</div><div class="habit-meta"><span class="tag tag-green">${h.daysClean}d clean</span><span>Best: ${h.longestClean || 0}d</span><span>Relapses: ${h.relapses || 0}</span></div></div><button class="btn btn-xs btn-danger" onclick="app.recordRelapse('${h.id}');app.render()">Relapse</button></div>`;
        });
        html += `</div>`;
      }

      // Chains
      const chains = this.data.chains.filter((c) =>
        c.habitIds.some((hid) => {
          const h = this.data.habits.find((x) => x.id === hid);
          return h && this.isScheduledFor(h, d);
        })
      );
      if (chains.length > 0) {
        html += `<div class="section-header"><h2>Chains</h2></div><div class="mb-24 anim-stagger">`;
        chains.forEach((c) => {
          const compl = this.isChainComplete(c.id, d);
          html += `<div class="chain-card ${compl ? "card-glow-green" : ""}"><div class="chain-header"><h3>${compl ? "✅" : "⛓️"} ${escHtml(c.name)}</h3><span class="tag ${compl ? "tag-green" : ""}">${compl ? "Done" : "In Progress"}</span></div><div class="chain-habits">${c.habitIds.map((hid) => { const h = this.data.habits.find((x) => x.id === hid); if (!h) return ""; const e = this.getHabitEntry(hid, d); return `<div class="flex items-center gap-8" style="padding:3px 0;font-size:0.85rem;opacity:${e && e.completed ? 0.5 : 1}"><span>${e && e.completed ? "✅" : "⬜"}</span><span>${escHtml(h.name)}</span></div>`; }).join("")}</div></div>`;
        });
        html += `</div>`;
      }

      // Tasks today
      if (todayTasks.length > 0) {
        html += `<div class="section-header"><h2>Tasks Due Today</h2></div><div class="list-gap anim-stagger mb-24">${todayTasks.map((t) => this.renderTaskItemHTML(t)).join("")}</div>`;
      }

      // Weekly chart
      const weekScores = this.getWeeklyProductivityScores();
      html += `<div class="card mb-24"><div class="card-header"><h3>📈 Weekly Productivity</h3></div>
        ${SVG.lineChart([{ data: weekScores.map((s) => s.score), color: "#22c55e" }], weekScores.map((s) => s.day), 500, 180)}
      </div>`;

      area.innerHTML = html;
      this.bindHabitActions(area, d);
    }

    /* ================================================================
       RENDER: HABITS
       ================================================================ */
    renderHabits(area) {
      const active = this.data.habits.filter(
        (h) => !h.archived && !h.isBreakHabit
      );
      const breakH = this.data.habits.filter(
        (h) => !h.archived && h.isBreakHabit
      );
      const archived = this.data.habits.filter((h) => h.archived);
      const d = today();

      let html = `<div class="section-header"><h2>All Habits</h2><div class="flex gap-8"><button class="btn btn-sm btn-secondary" onclick="app.openChainModal()">⛓️ Chain</button><button class="btn btn-sm btn-primary" onclick="app.openQuickAdd()">+ New</button></div></div>
        <div class="tabs"><button class="tab-btn active" data-ht="active">Active (${active.length})</button><button class="tab-btn" data-ht="break">Break (${breakH.length})</button><button class="tab-btn" data-ht="archived">Archived (${archived.length})</button><button class="tab-btn" data-ht="chains">Chains (${this.data.chains.length})</button></div>
        <div id="htC"></div>`;
      area.innerHTML = html;

      const renderTab = (tab) => {
        const tc = $("#htC");
        if (tab === "active") {
          if (!active.length) {
            tc.innerHTML = `<div class="empty-state"><span class="empty-icon">🌱</span><h3>No habits yet</h3><p>Create your first habit</p><button class="btn btn-primary" onclick="app.openQuickAdd()">+ Create Habit</button></div>`;
            return;
          }
          tc.innerHTML = `<div class="list-gap anim-stagger">${active
            .map((h) => {
              const sparkData = [];
              for (let i = 13; i >= 0; i--) {
                const dd = addDays(d, -i);
                const e = this.getHabitEntry(h.id, dd);
                sparkData.push(e && e.completed ? 1 : 0);
              }
              const m = this.getHabitMomentum(h);
              const hs = this.getHabitHealthScore(h);
              const catColor = COLORS_CAT[h.category] || "#888";
              return `<div class="habit-item"><div class="priority-dot priority-${h.priority}"></div><div class="habit-info">
              <div class="habit-name"><span class="habit-name-link" onclick="app.openHabitDetail('${h.id}')">${escHtml(h.name)}</span> ${h.currentStreak > 0 ? `<span class="streak-badge"><span class="streak-fire-anim">🔥</span>${h.currentStreak}</span>` : ""}</div>
              <div class="habit-meta"><span class="category-tag" style="border-color:${catColor};color:${catColor}">${h.category}</span><span>${h.type}</span><span>${h.schedule?.type || "daily"}</span><span>M:${m}%</span><span>H:${hs}</span></div>
            </div><div style="margin:0 6px">${SVG.sparkline(sparkData, 80, 22, catColor)}</div>
            <div class="habit-actions">
              <button class="h-act-btn" onclick="app.openHabitDetail('${h.id}')">📊</button>
              <button class="h-act-btn" onclick="app.openEditHabit('${h.id}')">✏️</button>
              <button class="h-act-btn" onclick="app.archiveHabit('${h.id}');app.render()">📦</button>
              <button class="h-act-btn" onclick="app.confirm('Delete Habit','Delete permanently?',()=>{app.deleteHabit('${h.id}');app.render()},'🗑️')">🗑️</button>
            </div></div>`;
            })
            .join("")}</div>`;
        } else if (tab === "break") {
          if (!breakH.length) {
            tc.innerHTML = `<div class="empty-state"><span class="empty-icon">🚫</span><h3>No break habits</h3></div>`;
            return;
          }
          tc.innerHTML = `<div class="list-gap anim-stagger">${breakH.map((h) => `<div class="habit-item"><div class="priority-dot priority-${h.priority}"></div><div class="habit-info"><div class="habit-name">🚫 ${escHtml(h.name)}</div><div class="habit-meta"><span class="tag tag-green">${h.daysClean}d clean</span><span>Best: ${h.longestClean || 0}d</span><span>Relapses: ${h.relapses || 0}</span></div></div><div class="habit-actions"><button class="btn btn-xs btn-danger" onclick="app.recordRelapse('${h.id}');app.render()">Relapse</button><button class="h-act-btn" onclick="app.openHabitDetail('${h.id}')">📊</button><button class="h-act-btn" onclick="app.confirm('Delete?','',()=>{app.deleteHabit('${h.id}');app.render()},'🗑️')">🗑️</button></div></div>`).join("")}</div>`;
        } else if (tab === "archived") {
          if (!archived.length) {
            tc.innerHTML = `<div class="empty-state"><span class="empty-icon">📦</span><h3>No archived habits</h3></div>`;
            return;
          }
          tc.innerHTML = `<div class="list-gap anim-stagger">${archived.map((h) => `<div class="habit-item opacity-50"><div class="habit-info"><div class="habit-name">${escHtml(h.name)}</div><div class="habit-meta"><span class="category-tag">${h.category}</span><span>Best: ${h.longestStreak}</span></div></div><button class="btn btn-xs btn-secondary" onclick="app.archiveHabit('${h.id}');app.render()">Unarchive</button></div>`).join("")}</div>`;
        } else {
          if (!this.data.chains.length) {
            tc.innerHTML = `<div class="empty-state"><span class="empty-icon">⛓️</span><h3>No chains</h3><button class="btn btn-primary" onclick="app.openChainModal()">+ Create Chain</button></div>`;
            return;
          }
          tc.innerHTML = this.data.chains
            .map((c) => {
              const comp = this.isChainComplete(c.id, d);
              return `<div class="chain-card"><div class="chain-header"><h3>${comp ? "✅" : "⛓️"} ${escHtml(c.name)}</h3><button class="h-act-btn" onclick="app.confirm('Delete chain?','',()=>{app.data.chains=app.data.chains.filter(x=>x.id!=='${c.id}');app.save();app.render()},'🗑️')">🗑️</button></div><div class="chain-habits">${c.habitIds.map((hid) => { const h = this.data.habits.find((x) => x.id === hid); if (!h) return ""; const e = this.getHabitEntry(hid, d); return `<div class="flex items-center gap-8" style="padding:3px 0;font-size:0.85rem"><span>${e && e.completed ? "✅" : "⬜"}</span>${escHtml(h.name)}</div>`; }).join("")}</div></div>`;
            })
            .join("");
        }
      };
      renderTab("active");
      $$("[data-ht]", area).forEach((b) =>
        b.addEventListener("click", () => {
          $$("[data-ht]", area).forEach((x) => x.classList.remove("active"));
          b.classList.add("active");
          renderTab(b.dataset.ht);
        })
      );
    }

    openHabitDetail(id) {
      this.selectedHabitId = id;
      this.section = "habits";
      this.render();
    }

    renderHabitDetail(area) {
      const h = this.data.habits.find((x) => x.id === this.selectedHabitId);
      if (!h) {
        this.selectedHabitId = null;
        this.render();
        return;
      }
      const c7 = this.getHabitConsistency(h, 7);
      const c30 = this.getHabitConsistency(h, 30);
      const c90 = this.getHabitConsistency(h, 90);
      const momentum = this.getHabitMomentum(h);
      const difficulty = this.getHabitDifficulty(h);
      const health = this.getHabitHealthScore(h);
      const trend = this.getHabitTrend(h.id, 30);
      const weekPerf = this.getHabitWeekdayPerformance(h.id);
      const monthlyComp = this.getHabitMonthlyComparison(h.id);
      const calData = this.getHabitCalendarData(h.id);
      const daysActive = daysBetween(h.createdAt, today());
      const catColor = COLORS_CAT[h.category] || "#888";

      let html = `<button class="btn btn-sm btn-ghost mb-16" onclick="app.selectedHabitId=null;app.render()">← Back to Habits</button>`;
      html += `<div class="section-header"><h2>${h.isBreakHabit ? "🚫 " : ""}${escHtml(h.name)}</h2><span class="category-tag" style="border-color:${catColor};color:${catColor};font-size:0.85rem;padding:5px 14px">${h.category}</span></div>`;

      html += `<div class="stats-row anim-stat">
        <div class="stat-card">${SVG.progressRing(c30, 80, c30 >= 70 ? "var(--green)" : c30 >= 40 ? "var(--yellow)" : "var(--red)", "30d")}</div>
        <div class="stat-card"><div class="stat-val"><span class="streak-fire-anim">🔥</span> ${h.currentStreak}</div><div class="stat-label">Current Streak</div></div>
        <div class="stat-card"><div class="stat-val">${h.longestStreak}</div><div class="stat-label">Best Streak</div></div>
        <div class="stat-card"><div class="stat-val">${h.totalCompletions}</div><div class="stat-label">Total Done</div></div>
        <div class="stat-card"><div class="stat-val">${momentum}%</div><div class="stat-label">Momentum</div></div>
        <div class="stat-card"><div class="stat-val" style="color:${health >= 70 ? "var(--green)" : health >= 40 ? "var(--yellow)" : "var(--red)"}">${health}</div><div class="stat-label">Health</div></div>
      </div>`;

      html += `<div class="card mb-24"><div class="card-header"><h3>Consistency</h3></div>
        <div class="flex gap-20 justify-center flex-wrap">${SVG.progressRing(c7, 80, "var(--blue)", "7d")}${SVG.progressRing(c30, 80, "var(--green)", "30d")}${SVG.progressRing(c90, 80, "var(--purple)", "90d")}</div></div>`;

      html += `<div class="card mb-24"><div class="card-header"><h3>30-Day Trend</h3></div>
        ${SVG.lineChart([{ data: trend.map((t) => (t.completed ? 1 : 0)), color: catColor }], trend.map((t) => t.date.slice(5)), 500, 150)}</div>`;

      // Calendar
      html += `<div class="grid-2 mb-24">`;
      const now = new Date();
      for (let m = 2; m >= 0; m--) {
        const dt = new Date(now.getFullYear(), now.getMonth() - m, 1);
        html += `<div class="card">${SVG.miniCalendar(dt.getFullYear(), dt.getMonth(), calData)}</div>`;
      }
      html += `</div>`;

      // Radar + bars
      html += `<div class="grid-2 mb-24">
        <div class="card"><div class="card-header"><h3>Day Performance</h3></div>
          ${SVG.radarChart(weekPerf.map((w) => w.day.slice(0, 3)), [{ data: weekPerf.map((w) => w.rate), color: catColor }], 220)}</div>
        <div class="card"><div class="card-header"><h3>Day Breakdown</h3></div>
          <div class="bar-chart" style="height:140px">${weekPerf.map((w) => { const col = w.rate >= 70 ? "var(--green)" : w.rate >= 40 ? "var(--yellow)" : "var(--red)"; return `<div class="bar-col"><div class="bar-val">${w.rate}%</div><div class="bar" style="height:${Math.max(w.rate, 3)}%;background:${col}"></div><div class="bar-label">${w.day.slice(0, 3)}</div></div>`; }).join("")}</div></div></div>`;

      if (monthlyComp.length > 0)
        html += `<div class="card mb-24"><div class="card-header"><h3>Monthly Comparison</h3></div><div class="bar-chart" style="height:140px">${monthlyComp.map((m) => { const col = m.rate >= 70 ? "var(--green)" : m.rate >= 40 ? "var(--yellow)" : "var(--red)"; return `<div class="bar-col"><div class="bar-val">${m.rate}%</div><div class="bar" style="height:${Math.max(m.rate, 3)}%;background:${col}"></div><div class="bar-label">${m.label}</div></div>`; }).join("")}</div></div>`;

      if (h.type === "measurable") {
        const vals = trend.map((t) => t.value);
        const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        html += `<div class="card mb-24"><div class="card-header"><h3>Value Trend (${escHtml(h.metricLabel || "units")})</h3><span class="text-muted text-sm">Avg: ${avg.toFixed(1)}</span></div>${SVG.lineChart([{ data: vals, color: catColor }], trend.map((t) => t.date.slice(5)), 500, 180)}</div>`;
      }
      if (h.type === "timer") {
        const times = trend.map((t) => t.timeSpent / 60);
        const totalTime = trend.reduce((s, t) => s + t.timeSpent, 0);
        html += `<div class="card mb-24"><div class="card-header"><h3>Time Logged (min)</h3><span class="text-muted text-sm">Total: ${fmtTimeMini(totalTime)}</span></div>${SVG.lineChart([{ data: times, color: "var(--cyan)" }], trend.map((t) => t.date.slice(5)), 500, 180)}</div>`;
      }

      html += `<div class="card mb-24"><div class="card-header"><h3>Details</h3></div><table class="report-table">
        <tr><td>Type</td><td class="fw-700">${h.type}</td></tr>
        <tr><td>Schedule</td><td class="fw-700">${h.schedule?.type || "daily"}</td></tr>
        <tr><td>Priority</td><td class="fw-700">${PRIORITIES[h.priority - 1]?.label || "Medium"}</td></tr>
        <tr><td>Created</td><td class="fw-700">${h.createdAt}</td></tr>
        <tr><td>Days Active</td><td class="fw-700">${daysActive}</td></tr>
        <tr><td>Difficulty</td><td class="fw-700" style="color:${difficulty > 50 ? "var(--red)" : "var(--green)"}">${difficulty}%</td></tr>
        ${h.metricTarget ? `<tr><td>Target</td><td class="fw-700">${h.metricTarget} ${escHtml(h.metricLabel)}</td></tr>` : ""}
        ${h.notes ? `<tr><td>Notes</td><td>${escHtml(h.notes)}</td></tr>` : ""}
      </table></div>`;

      html += `<div class="flex gap-8 flex-wrap">
        <button class="btn btn-secondary" onclick="app.openEditHabit('${h.id}')">✏️ Edit</button>
        <button class="btn btn-secondary" onclick="app.resetHabit('${h.id}');app.render()">🔄 Reset</button>
        <button class="btn btn-secondary" onclick="app.archiveHabit('${h.id}');app.selectedHabitId=null;app.render()">📦 ${h.archived ? "Unarchive" : "Archive"}</button>
        <button class="btn btn-danger" onclick="app.confirm('Delete Habit','This cannot be undone.',()=>{app.deleteHabit('${h.id}');app.selectedHabitId=null;app.render()},'🗑️')">🗑️ Delete</button>
      </div>`;
      area.innerHTML = html;
    }

    openEditHabit(id) {
      const h = this.data.habits.find((x) => x.id === id);
      if (!h) return;
      const body = `<form id="ehF">
        <div class="form-group"><label>Name</label><input name="name" value="${escHtml(h.name)}" required></div>
        <div class="form-row"><div class="form-group"><label>Category</label><select name="category">${CATEGORIES.map((c) => `<option value="${c}" ${h.category === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
        <div class="form-group"><label>Priority</label><select name="priority">${PRIORITIES.map((p) => `<option value="${p.val}" ${h.priority === p.val ? "selected" : ""}>${p.label}</option>`).join("")}</select></div></div>
        ${h.type === "measurable" ? `<div class="form-row"><div class="form-group"><label>Metric</label><input name="metricLabel" value="${escHtml(h.metricLabel || "")}"></div><div class="form-group"><label>Target</label><input name="metricTarget" type="number" value="${h.metricTarget || 0}"></div></div>` : ""}
        <div class="form-group"><label>Notes</label><textarea name="notes" rows="2">${escHtml(h.notes || "")}</textarea></div>
        <div class="form-group"><label>Depends On</label><select name="dependsOn"><option value="">None</option>${this.data.habits.filter((x) => x.id !== id && !x.archived).map((x) => `<option value="${x.id}" ${h.dependsOn === x.id ? "selected" : ""}>${escHtml(x.name)}</option>`).join("")}</select></div>
        <button type="submit" class="btn btn-primary btn-block">Save Changes</button></form>`;
      this.openModal("Edit Habit", body, "", "✏️");
      $("#ehF").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        this.updateHabit(id, { name: fd.get("name"), category: fd.get("category"), priority: parseInt(fd.get("priority")), metricLabel: fd.get("metricLabel") || h.metricLabel, metricTarget: parseFloat(fd.get("metricTarget")) || h.metricTarget, notes: fd.get("notes"), dependsOn: fd.get("dependsOn") || null });
        this.closeModal();
        this.render();
      });
    }

    openChainModal() {
      const habits = this.data.habits.filter(
        (h) => !h.archived && !h.isBreakHabit
      );
      const body = `<form id="cF"><div class="form-group"><label>Chain Name</label><input name="name" required placeholder="e.g., Morning Routine"></div><div class="form-group"><label>Select Habits (2+)</label><div class="list-gap">${habits.map((h) => `<label class="checkbox-label"><input type="checkbox" name="ids" value="${h.id}"> ${escHtml(h.name)}</label>`).join("")}</div></div><button type="submit" class="btn btn-primary btn-block">Create Chain</button></form>`;
      this.openModal("Create Chain", body, "", "⛓️");
      $("#cF").addEventListener("submit", (e) => {
        e.preventDefault();
        const ids = $$("[name=ids]:checked", e.target).map((c) => c.value);
        if (ids.length < 2) {
          this.toast("Select 2+ habits", "error");
          return;
        }
        this.createChain({
          name: new FormData(e.target).get("name"),
          habitIds: ids,
        });
        this.closeModal();
        this.render();
      });
    }

    /* ================================================================
       RENDER: TASKS
       ================================================================ */
    renderTasks(area) {
      let filter = "all";
      const rl = () => {
        const tasks = this.getFilteredTasks(filter);
        const counts = { all: this.data.tasks.length, today: this.getFilteredTasks("today").length, pending: this.getFilteredTasks("pending").length, completed: this.getFilteredTasks("completed").length, high: this.getFilteredTasks("high").length, overdue: this.getFilteredTasks("overdue").length };
        area.innerHTML = `<div class="section-header"><h2>Tasks</h2><button class="btn btn-sm btn-primary" onclick="app.openQuickAdd()">+ New Task</button></div>
          <div class="filter-bar">${Object.entries(counts).map(([f, c]) => `<button class="filter-chip ${filter === f ? "active" : ""}" data-f="${f}">${f.charAt(0).toUpperCase() + f.slice(1)} (${c})</button>`).join("")}</div>
          <div class="list-gap anim-stagger">${tasks.length === 0 ? `<div class="empty-state"><span class="empty-icon">✅</span><h3>No tasks here</h3></div>` : tasks.sort((a, b) => b.priority - a.priority).map((t) => this.renderTaskItemHTML(t)).join("")}</div>`;
        $$("[data-f]", area).forEach((b) =>
          b.addEventListener("click", () => {
            filter = b.dataset.f;
            rl();
          })
        );
      };
      rl();
    }

    /* ================================================================
       RENDER: GOALS
       ================================================================ */
    renderGoals(area) {
      const active = this.data.goals.filter((g) => !g.completed);
      const done = this.data.goals.filter((g) => g.completed);
      let html = `<div class="section-header"><h2>Goals</h2><button class="btn btn-sm btn-primary" onclick="app.openQuickAdd()">+ New Goal</button></div>
        <div class="tabs"><button class="tab-btn active" data-gt="a">Active (${active.length})</button><button class="tab-btn" data-gt="d">Done (${done.length})</button></div><div id="gC"></div>`;
      area.innerHTML = html;
      const rt = (tab) => {
        const gc = $("#gC");
        const goals = tab === "a" ? active : done;
        if (!goals.length) {
          gc.innerHTML = `<div class="empty-state"><span class="empty-icon">🎯</span><h3>No ${tab === "a" ? "active" : "completed"} goals</h3></div>`;
          return;
        }
        gc.innerHTML = `<div class="card-grid-2 anim-stagger">${goals.map((g) => {
          const prog = this.calcGoalProgress(g);
          const daysLeft = g.deadline ? daysBetween(today(), g.deadline) : null;
          const expected = g.deadline ? clamp(Math.round((daysBetween(g.createdAt, today()) / Math.max(daysBetween(g.createdAt, g.deadline), 1)) * 100), 0, 100) : null;
          const status = expected !== null ? (prog >= expected ? "ahead" : "behind") : null;
          return `<div class="goal-card">
            <div class="flex justify-between items-center mb-8"><div class="goal-title">${escHtml(g.name)}</div><div class="flex gap-6">
              <button class="h-act-btn" onclick="app.openEditGoal('${g.id}')">✏️</button>
              <button class="h-act-btn" onclick="app.completeGoal('${g.id}');app.render()">${g.completed ? "↩️" : "✅"}</button>
              <button class="h-act-btn" onclick="app.confirm('Delete Goal?','',()=>{app.deleteGoal('${g.id}');app.render()},'🗑️')">🗑️</button></div></div>
            ${g.description ? `<div class="goal-desc">${escHtml(g.description)}</div>` : ""}
            <div class="flex items-center gap-16 mb-12">${SVG.progressRing(prog, 64, prog >= 70 ? "var(--green)" : "var(--yellow)")}
              <div><div class="text-sm">${daysLeft !== null ? (daysLeft >= 0 ? `${daysLeft} days left` : `<span class="text-red">Overdue ${-daysLeft}d</span>`) : "No deadline"}</div>
              ${status ? `<div class="text-sm mt-4 ${status === "ahead" ? "text-green" : "text-red"}">${status === "ahead" ? "📈 Ahead" : "📉 Behind"} (Exp: ${expected}%)</div>` : ""}</div></div>
            ${g.milestones.length > 0 ? `<div class="milestone-list">${g.milestones.map((m) => `<div class="milestone-item ${m.completed ? "done" : ""}"><div class="habit-check ${m.completed ? "checked" : ""}" onclick="app.completeMilestone('${g.id}','${m.id}');app.render()" style="width:20px;height:20px;font-size:0.65rem">${m.completed ? "✓" : ""}</div><span>${escHtml(m.name)}</span></div>`).join("")}</div>` : ""}
            <button class="btn btn-xs btn-ghost mt-8" onclick="app.addMSPrompt('${g.id}')">+ Milestone</button>
          </div>`;
        }).join("")}</div>`;
      };
      rt("a");
      $$("[data-gt]", area).forEach((b) =>
        b.addEventListener("click", () => {
          $$("[data-gt]", area).forEach((x) => x.classList.remove("active"));
          b.classList.add("active");
          rt(b.dataset.gt);
        })
      );
    }
    openEditGoal(id) {
      const g = this.data.goals.find((x) => x.id === id);
      if (!g) return;
      const body = `<form id="egF"><div class="form-group"><label>Name</label><input name="name" value="${escHtml(g.name)}" required></div><div class="form-group"><label>Description</label><textarea name="desc" rows="2">${escHtml(g.description || "")}</textarea></div><div class="form-group"><label>Deadline</label><input name="deadline" type="date" value="${g.deadline || ""}"></div><div class="form-group"><label>Link Habits</label><div class="list-gap">${this.data.habits.filter((h) => !h.archived && !h.isBreakHabit).map((h) => `<label class="checkbox-label"><input type="checkbox" name="lh" value="${h.id}" ${(g.linkedHabitIds || []).includes(h.id) ? "checked" : ""}> ${escHtml(h.name)}</label>`).join("")}</div></div><button type="submit" class="btn btn-primary btn-block">Save</button></form>`;
      this.openModal("Edit Goal", body, "", "✏️");
      $("#egF").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        Object.assign(g, { name: fd.get("name"), description: fd.get("desc"), deadline: fd.get("deadline"), linkedHabitIds: $$("[name=lh]:checked", e.target).map((c) => c.value) });
        this.save();
        this.closeModal();
        this.render();
        this.toast("Goal updated!", "success");
      });
    }
    addMSPrompt(gid) {
      const body = `<form id="msF"><div class="form-group"><label>Milestone Name</label><input name="name" required></div><button type="submit" class="btn btn-primary btn-block">Add</button></form>`;
      this.openModal("Add Milestone", body, "", "🏁");
      $("#msF").addEventListener("submit", (e) => {
        e.preventDefault();
        this.addMilestone(gid, new FormData(e.target).get("name"));
        this.closeModal();
        this.render();
        this.toast("Milestone added!", "success");
      });
    }

    /* ================================================================
       RENDER: ANALYTICS
       ================================================================ */
    renderAnalytics(area) {
      const w7 = this.getCompletionRate(7),
        w30 = this.getCompletionRate(30),
        w90 = this.getCompletionRate(90);
      const avgD = this.data.lifetime.totalHabitsCompleted / Math.max(daysBetween(this.data.lifetime.startDate, today()), 1);
      const tRate = this.data.tasks.length > 0 ? Math.round((this.data.tasks.filter((t) => t.completed).length / this.data.tasks.length) * 100) : 0;
      const catStats = this.getCategoryStats();
      const failData = this.getWeekdayFailureAnalysis();
      const weekScores = this.getWeeklyProductivityScores();
      const monthTrend = this.getMonthlyTrend();
      const timeInv = this.getTimeInvestment();
      const correlations = this.getCorrelationData();
      const heatmap = this.getHeatmapData(3);
      const { best, worst } = this.getBestWorstHabits();
      const habits = this.data.habits.filter((h) => !h.archived && !h.isBreakHabit);

      let html = `<div class="section-header"><h2>Analytics Dashboard</h2></div>
        <div class="stats-row anim-stat">
          <div class="stat-card">${SVG.progressRing(w7, 76, "var(--blue)", "7d")}</div>
          <div class="stat-card">${SVG.progressRing(w30, 76, "var(--green)", "30d")}</div>
          <div class="stat-card">${SVG.progressRing(w90, 76, "var(--purple)", "90d")}</div>
          <div class="stat-card"><div class="stat-val">${avgD.toFixed(1)}</div><div class="stat-label">Avg/Day</div></div>
          <div class="stat-card"><div class="stat-val">${tRate}%</div><div class="stat-label">Task Rate</div></div>
          <div class="stat-card"><div class="stat-val">${this.data.lifetime.longestStreak}</div><div class="stat-label">Best Streak</div></div>
        </div>`;

      html += `<div class="card mb-24"><div class="card-header"><h3>📈 30-Day Productivity</h3></div>${SVG.lineChart([{ data: monthTrend.map((d) => d.score), color: "#22c55e" }], monthTrend.map((d) => d.date.slice(5)), 600, 200)}</div>`;

      // Category radar + donut
      const activeCats = Object.entries(catStats).filter(([, s]) => s.scheduled > 0);
      html += `<div class="grid-2 mb-24">`;
      if (activeCats.length >= 3) {
        html += `<div class="card"><div class="card-header"><h3>Category Radar</h3></div>${SVG.radarChart(activeCats.map(([c]) => c.slice(0, 8)), [{ data: activeCats.map(([, s]) => s.scheduled > 0 ? Math.round((s.completed / s.scheduled) * 100) : 0), color: "#3b82f6" }], 240)}</div>`;
      } else {
        html += `<div class="card"><div class="card-header"><h3>Category Radar</h3></div><p class="text-muted text-sm p-16">Need 3+ categories</p></div>`;
      }
      const donutData = activeCats.map(([cat, s]) => ({ label: cat, value: s.completed, color: COLORS_CAT[cat] || "#888" }));
      html += `<div class="card"><div class="card-header"><h3>Completions</h3></div>
        <div class="flex items-center gap-20 justify-center">${SVG.donutChart(donutData, 150, 20)}
        <div>${donutData.filter((d) => d.value > 0).map((d) => `<div class="flex items-center gap-6 mb-4" style="font-size:0.78rem"><div style="width:10px;height:10px;border-radius:50%;background:${d.color};flex-shrink:0"></div>${d.label}: ${d.value}</div>`).join("")}</div></div></div></div>`;

      // Weekly + failure
      html += `<div class="grid-2 mb-24">
        <div class="card"><div class="card-header"><h3>Weekly Scores</h3></div><div class="bar-chart" style="height:140px">${weekScores.map((s) => { const c = s.score >= 80 ? "var(--green)" : s.score >= 50 ? "var(--yellow)" : "var(--red)"; return `<div class="bar-col"><div class="bar-val">${s.score}%</div><div class="bar" style="height:${Math.max(s.score, 3)}%;background:${c}"></div><div class="bar-label">${s.day}</div></div>`; }).join("")}</div></div>
        <div class="card"><div class="card-header"><h3>Miss Rate</h3></div><div class="bar-chart" style="height:140px">${failData.map((f) => { const c = f.rate > 50 ? "var(--red)" : f.rate > 25 ? "var(--yellow)" : "var(--green)"; return `<div class="bar-col"><div class="bar-val">${f.rate}%</div><div class="bar" style="height:${Math.max(f.rate, 3)}%;background:${c}"></div><div class="bar-label">${f.dayShort}</div></div>`; }).join("")}</div></div></div>`;

      // Heatmap
      html += `<div class="card mb-24"><div class="card-header"><h3>🗓️ Heatmap</h3></div>
        <div class="flex gap-4 mb-8">${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<div class="hm-header" style="flex:1">${d}</div>`).join("")}</div>
        <div class="heatmap-grid">`;
      const hmEntries = Object.entries(heatmap).sort((a, b) => a[0].localeCompare(b[0]));
      if (hmEntries.length > 0) {
        const fd = dayOfWeek(hmEntries[0][0]);
        for (let i = 0; i < fd; i++) html += `<div class="hm-cell lvl-0"></div>`;
      }
      hmEntries.forEach(([date, val]) => {
        const lvl = val === 0 ? 0 : val <= 0.25 ? 1 : val <= 0.5 ? 2 : val <= 0.75 ? 3 : 4;
        html += `<div class="hm-cell lvl-${lvl}"><span class="hm-tooltip">${date}: ${Math.round(val * 100)}%</span></div>`;
      });
      html += `</div><div class="flex gap-8 items-center mt-8"><span class="text-xs text-muted">Less</span>`;
      [0, 1, 2, 3, 4].forEach((l) => (html += `<div class="hm-cell lvl-${l}" style="width:14px;height:14px;display:inline-block"></div>`));
      html += `<span class="text-xs text-muted">More</span></div></div>`;

      // Rankings
      html += `<div class="grid-2 mb-24"><div class="card"><div class="card-header"><h3>🏆 Best Habits</h3></div>${best.slice(0, 5).map((b) => `<div class="flex justify-between items-center mb-8"><span class="text-sm">${escHtml(b.habit.name)}</span><span class="text-sm fw-700 text-green">${b.rate}%</span></div>`).join("")}</div>
        <div class="card"><div class="card-header"><h3>⚠️ Needs Work</h3></div>${worst.filter((w) => w.rate < 100).slice(0, 5).map((w) => `<div class="flex justify-between items-center mb-8"><span class="text-sm">${escHtml(w.habit.name)}</span><span class="text-sm fw-700 text-red">${w.rate}%</span></div>`).join("")}</div></div>`;

      // Momentum + Health
      if (habits.length > 0) {
        html += `<div class="grid-2 mb-24"><div class="card"><div class="card-header"><h3>Momentum</h3></div>${habits.sort((a, b) => this.getHabitMomentum(b) - this.getHabitMomentum(a)).slice(0, 8).map((h) => { const mo = this.getHabitMomentum(h); const col = mo >= 70 ? "var(--green)" : mo >= 40 ? "var(--yellow)" : "var(--red)"; return `<div class="mb-8"><div class="flex justify-between items-center mb-4"><span class="text-sm">${escHtml(h.name)}</span><span class="text-sm fw-700" style="color:${col}">${mo}%</span></div><div class="progress-bar" style="height:5px"><div class="progress-fill" style="width:${mo}%;background:${col}"></div></div></div>`; }).join("")}</div>
        <div class="card"><div class="card-header"><h3>Health Scores</h3></div>${habits.sort((a, b) => this.getHabitHealthScore(b) - this.getHabitHealthScore(a)).slice(0, 8).map((h) => { const hs = this.getHabitHealthScore(h); const col = hs >= 70 ? "var(--green)" : hs >= 40 ? "var(--yellow)" : "var(--red)"; return `<div class="mb-8"><div class="flex justify-between items-center mb-4"><span class="text-sm">${escHtml(h.name)}</span><span class="text-sm fw-700" style="color:${col}">${hs}</span></div><div class="progress-bar" style="height:5px"><div class="progress-fill" style="width:${hs}%;background:${col}"></div></div></div>`; }).join("")}</div></div>`;
      }

      // Correlations
      if (correlations.length > 0)
        html += `<div class="card mb-24"><div class="card-header"><h3>🔗 Correlations</h3></div><table class="report-table"><thead><tr><th>Habit 1</th><th>Habit 2</th><th>Rate</th></tr></thead><tbody>${correlations.map((c) => `<tr><td>${escHtml(c.h1)}</td><td>${escHtml(c.h2)}</td><td class="fw-700" style="color:${c.correlation >= 70 ? "var(--green)" : "var(--fg3)"}">${c.correlation}%</td></tr>`).join("")}</tbody></table></div>`;

      // Time investment
      if (Object.keys(timeInv).length > 0) {
        const totalT = Object.values(timeInv).reduce((a, b) => a + b, 0);
        const tiData = Object.entries(timeInv).map(([cat, secs]) => ({ label: cat, value: secs, color: COLORS_CAT[cat] || "#888" }));
        html += `<div class="card mb-24"><div class="card-header"><h3>⏱️ Time Investment</h3><span class="text-muted text-sm">Total: ${fmtTimeMini(totalT)}</span></div>
          <div class="flex items-center gap-20 justify-center">${SVG.donutChart(tiData, 140, 18)}
          <div>${tiData.map((d) => `<div class="flex items-center gap-6 mb-4" style="font-size:0.78rem"><div style="width:10px;height:10px;border-radius:50%;background:${d.color};flex-shrink:0"></div>${d.label}: ${fmtTimeMini(d.value)}</div>`).join("")}</div></div></div>`;
      }

      area.innerHTML = html;
    }

    /* ================================================================
       RENDER: REPORTS
       ================================================================ */
    renderReports(area) {
      const weekly = this.generateWeeklyReport();
      const monthly = this.generateMonthlyReport();
      const lt = this.data.lifetime;

      let html = `<div class="section-header"><h2>Reports</h2><div class="flex gap-8 flex-wrap"><button class="btn btn-sm btn-secondary" onclick="app.exportJSON()">📥 JSON</button><button class="btn btn-sm btn-secondary" onclick="app.exportCSV()">📊 CSV</button><button class="btn btn-sm btn-secondary" onclick="app.printReport()">🖨️ Print</button></div></div>

        <div class="grid-2 mb-24">
          <div class="card"><div class="card-header"><h3>📅 Weekly</h3></div><table class="report-table"><tr><td>Rate</td><td class="fw-700">${weekly.completionRate}%</td></tr><tr><td>Habits</td><td class="fw-700">${weekly.habits.completed}/${weekly.habits.scheduled}</td></tr><tr><td>Tasks</td><td class="fw-700">${weekly.tasks.completed}</td></tr>${weekly.bestHabit ? `<tr><td>Best</td><td class="fw-700 text-green">${escHtml(weekly.bestHabit.name)} (${weekly.bestHabit.rate}%)</td></tr>` : ""}</table>${weekly.streakMilestones.length > 0 ? `<div class="mt-16">${weekly.streakMilestones.map((m) => `<div class="text-sm mb-4">🔥 ${escHtml(m.name)}: ${m.streak}d</div>`).join("")}</div>` : ""}</div>
          <div class="card"><div class="card-header"><h3>📊 Monthly</h3></div><table class="report-table"><tr><td>Rate</td><td class="fw-700">${monthly.completionRate}%</td></tr><tr><td>Habits</td><td class="fw-700">${monthly.habits.completed}/${monthly.habits.scheduled}</td></tr><tr><td>Tasks</td><td class="fw-700">${monthly.tasks.completed}</td></tr>${monthly.bestHabit ? `<tr><td>Best</td><td class="fw-700 text-green">${escHtml(monthly.bestHabit.name)} (${monthly.bestHabit.rate}%)</td></tr>` : ""}</table></div>
        </div>

        <div class="card mb-24"><div class="card-header"><h3>♾️ Lifetime Statistics</h3></div>
        <div class="stats-row anim-stat">
          <div class="stat-card"><div class="stat-val">${lt.totalHabitsCompleted}</div><div class="stat-label">Habits Done</div></div>
          <div class="stat-card"><div class="stat-val">${lt.totalTasksCompleted}</div><div class="stat-label">Tasks Done</div></div>
          <div class="stat-card"><div class="stat-val"><span class="streak-fire-anim">🔥</span> ${lt.longestStreak}</div><div class="stat-label">Best Streak</div></div>
          <div class="stat-card"><div class="stat-val">${fmtTimeMini(lt.totalTimeSpent)}</div><div class="stat-label">Timer Time</div></div>
          <div class="stat-card"><div class="stat-val">${daysBetween(lt.startDate, today())}</div><div class="stat-label">Days Active</div></div>
          <div class="stat-card"><div class="stat-val">${lt.perfectDays || 0}</div><div class="stat-label">Perfect Days</div></div>
          <div class="stat-card"><div class="stat-val">${this.data.unlockedAchievements.length}/${ACHIEVEMENTS.length}</div><div class="stat-label">Achievements</div></div>
        </div></div>

        <div class="card mb-24"><div class="card-header"><h3>All Habits</h3></div>
        <div style="overflow-x:auto"><table class="report-table"><thead><tr><th>Name</th><th>Type</th><th>Cat</th><th>Streak</th><th>Best</th><th>Total</th><th>Mom</th><th>Health</th></tr></thead>
        <tbody>${this.data.habits.filter((h) => !h.archived).map((h) => `<tr><td>${h.isBreakHabit ? "🚫 " : ""}${escHtml(h.name)}</td><td>${h.type}</td><td>${h.category}</td><td>${h.isBreakHabit ? h.daysClean + "d" : "🔥 " + h.currentStreak}</td><td>${h.isBreakHabit ? h.longestClean : h.longestStreak}</td><td>${h.totalCompletions}</td><td>${h.isBreakHabit ? "-" : this.getHabitMomentum(h) + "%"}</td><td>${h.isBreakHabit ? "-" : this.getHabitHealthScore(h)}</td></tr>`).join("")}</tbody></table></div></div>`;

      area.innerHTML = html;
    }

    /* ================================================================
       RENDER: ACHIEVEMENTS
       ================================================================ */
    renderAchievements(area) {
      const pct = Math.round(
        (this.data.unlockedAchievements.length / ACHIEVEMENTS.length) * 100
      );
      let html = `<div class="section-header"><h2>Achievements</h2><span class="text-muted">${this.data.unlockedAchievements.length} / ${ACHIEVEMENTS.length}</span></div>
        <div class="flex justify-center mb-24">${SVG.progressRing(pct, 120, "var(--yellow)", "Unlocked")}</div>
        <div class="achieve-grid anim-stagger">${ACHIEVEMENTS.map((a) => {
          const u = this.data.unlockedAchievements.includes(a.id);
          return `<div class="achieve-card ${u ? "unlocked" : "locked"}"><span class="ac-icon">${a.icon}</span><div class="ac-name">${a.name}</div><div class="ac-desc">${a.desc}</div><div class="ac-date">${u ? "✅ Unlocked" : "🔒 Locked"}</div></div>`;
        }).join("")}</div>`;
      area.innerHTML = html;
    }

    /* ================================================================
       RENDER: INSIGHTS
       ================================================================ */
    renderInsights(area) {
      const insights = this.generateInsights();
      const recs = this.generateRecommendations();
      const activeGoals = this.data.goals.filter(
        (g) => !g.completed && g.deadline
      );

      let html = `<div class="section-header"><h2>Smart Insights</h2></div><div class="anim-stagger mb-24">${insights.map((i) => `<div class="insight-card insight-card-${i.type || "info"}"><div class="insight-icon">${i.icon}</div><div class="insight-text"><h4>${i.title}</h4><p>${i.text}</p></div></div>`).join("")}</div>`;

      if (recs.length > 0)
        html += `<div class="section-header"><h2>Recommendations</h2></div><div class="anim-stagger mb-24">${recs.map((r) => `<div class="insight-card insight-card-info"><div class="insight-icon">${r.icon}</div><div class="insight-text"><h4>${r.title}</h4><p>${r.text}</p></div></div>`).join("")}</div>`;

      if (activeGoals.length > 0) {
        html += `<div class="section-header"><h2>Goal Tracking</h2></div><div class="anim-stagger mb-24">${activeGoals.map((g) => {
          const prog = this.calcGoalProgress(g);
          const dl = daysBetween(today(), g.deadline);
          const td = Math.max(daysBetween(g.createdAt, g.deadline), 1);
          const el = daysBetween(g.createdAt, today());
          const exp = clamp(Math.round((el / td) * 100), 0, 100);
          const diff = prog - exp;
          return `<div class="insight-card ${diff >= 0 ? "insight-card-positive" : "insight-card-danger"}"><div class="insight-icon">${diff >= 0 ? "📈" : "📉"}</div><div class="insight-text"><h4>${escHtml(g.name)}</h4><p>${prog}% done | Expected ${exp}% | ${diff >= 0 ? `Ahead by ${diff}%` : `Behind by ${-diff}%`} | ${dl >= 0 ? `${dl}d left` : "Overdue"}</p></div></div>`;
        }).join("")}</div>`;

        activeGoals
          .filter((g) => g.linkedHabitIds?.length > 0)
          .forEach((g) => {
            html += `<div class="card mb-16"><div class="card-header"><h3>Contribution: ${escHtml(g.name)}</h3></div>${g.linkedHabitIds.map((hid) => { const h = this.data.habits.find((x) => x.id === hid); if (!h) return ""; const rate = this.getHabitConsistency(h, 30); return `<div class="mb-8"><div class="flex justify-between items-center mb-4"><span class="text-sm">${escHtml(h.name)}</span><span class="text-sm fw-700">${rate}%</span></div><div class="progress-bar" style="height:5px"><div class="progress-fill" style="width:${rate}%"></div></div></div>`; }).join("")}</div>`;
          });
      }

      area.innerHTML = html;
    }

    /* ================================================================
       RENDER: SETTINGS
       ================================================================ */
    renderSettings(area) {
      const sz = new Blob([JSON.stringify(this.data)]).size;
      let html = `<div class="section-header"><h2>Settings</h2></div>
        <div class="card-grid-2">
          <div class="card"><div class="card-header"><h3>🎨 Appearance</h3></div>
            <div class="flex items-center justify-between mb-16"><span>Theme</span><button class="btn btn-sm btn-secondary" onclick="app.toggleTheme()">${this.data.settings.theme === "dark" ? "🌙 Dark" : "☀️ Light"}</button></div>
            <div class="flex items-center justify-between"><span>Daily Quotes</span><button class="btn btn-sm btn-secondary" onclick="app.data.settings.showQuotes=!app.data.settings.showQuotes;app.save();app.render()">${this.data.settings.showQuotes ? "✅ On" : "❌ Off"}</button></div></div>

          <div class="card"><div class="card-header"><h3>💾 Data Management</h3></div>
            <p class="text-sm text-muted mb-16">Storage: ${(sz / 1024).toFixed(1)} KB</p>
            <div class="flex flex-wrap gap-8">
              <button class="btn btn-sm btn-secondary" onclick="app.exportJSON()">📥 JSON</button>
              <button class="btn btn-sm btn-secondary" onclick="app.exportCSV()">📊 CSV</button>
              <button class="btn btn-sm btn-secondary" onclick="document.getElementById('impF').click()">📤 Import</button>
              <input type="file" id="impF" accept=".json" class="hidden" onchange="app.importJSON(this.files[0])">
              <button class="btn btn-sm btn-secondary" onclick="app.printReport()">🖨️ Print</button>
            </div></div>

          <div class="card"><div class="card-header"><h3>⚠️ Danger Zone</h3></div>
            <div class="flex flex-wrap gap-8">
              <button class="btn btn-sm btn-danger" onclick="app.confirm('Reset All Data','This will permanently delete everything.',()=>{localStorage.removeItem('Tracklytics_data');location.reload()},'🗑️')">🗑️ Reset All</button>
              <button class="btn btn-sm btn-danger" onclick="app.confirm('Clear History','Keep habits but remove all tracking data?',()=>{app.data.habitHistory={};app.save();app.render();app.toast('Cleared','info')},'🗑️')">Clear History</button>
            </div></div>

          <div class="card"><div class="card-header"><h3>⌨️ Keyboard Shortcuts</h3></div>
            <table class="report-table">
              <tr><td><kbd>1</kbd>-<kbd>9</kbd></td><td>Navigate sections</td></tr>
              <tr><td><kbd>/</kbd></td><td>Focus search</td></tr>
              <tr><td><kbd>T</kbd></td><td>Toggle theme</td></tr>
              <tr><td><kbd>Ctrl+N</kbd></td><td>Quick add</td></tr>
              <tr><td><kbd>Esc</kbd></td><td>Close modal/search</td></tr>
            </table></div>

          <div class="card"><div class="card-header"><h3>📊 Overview</h3></div>
            <table class="report-table">
              <tr><td>Habits</td><td class="fw-700">${this.data.habits.length} (${this.data.habits.filter((h) => !h.archived).length} active)</td></tr>
              <tr><td>Tasks</td><td class="fw-700">${this.data.tasks.length}</td></tr>
              <tr><td>Goals</td><td class="fw-700">${this.data.goals.length}</td></tr>
              <tr><td>Chains</td><td class="fw-700">${this.data.chains.length}</td></tr>
              <tr><td>History</td><td class="fw-700">${Object.keys(this.data.habitHistory).length} days</td></tr>
              <tr><td>Achievements</td><td class="fw-700">${this.data.unlockedAchievements.length}/${ACHIEVEMENTS.length}</td></tr>
            </table></div>
        </div>

        <div class="card mt-24"><div class="card-header"><h3>ℹ️ About Tracklytics</h3></div>
          <p class="text-sm text-muted">Tracklytics v3.5 — Complete Personal Productivity Platform</p>
          <p class="text-sm text-muted mt-8">100% offline, client-side only. All data stored in your browser's LocalStorage.</p>
          <p class="text-sm text-muted mt-8">Features: Yes/No · Measurable · Timer habits · Break/Quit tracking · Chains & Dependencies · Tasks · Goals & Milestones · 48 Achievements · SVG Charts · Heatmaps · Radar Charts · Correlations · Smart Insights · Reports · JSON/CSV Export · Print</p>
        </div>`;
      area.innerHTML = html;
    }
  }

  /* ================================================================
     BOOTSTRAP
     ================================================================ */
  window.app = new TracklyticsApp();
})();
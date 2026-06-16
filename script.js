const STORAGE_KEY = "focusroom.sessions.v1";
const DAILY_GOAL_KEY = "focusroom.dailyGoal.v1";
const TASKS_KEY = "focusroom.studyTasks.v1";

const pageTitles = {
  dashboard: "Dashboard",
  setup: "Plan Session",
  queue: "Study Queue",
  focus: "Focus Room",
  review: "Session Review",
  history: "Session Log",
};

const modeDurations = {
  "Quick Focus": 25,
  "Deep Work": 50,
  "Revision Sprint": 15,
  Custom: 25,
};

const priorityWeight = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const views = document.querySelectorAll(".view");
const viewTargetButtons = document.querySelectorAll("[data-view-target]");
const viewTabs = document.querySelectorAll(".view-tab");

const pageTitle = document.querySelector("#pageTitle");
const todayLabel = document.querySelector("#todayLabel");

const totalFocusMetric = document.querySelector("#totalFocusMetric");
const todaySessionsMetric = document.querySelector("#todaySessionsMetric");
const streakMetric = document.querySelector("#streakMetric");
const qualityMetric = document.querySelector("#qualityMetric");
const weekFocusMetric = document.querySelector("#weekFocusMetric");
const bestSubjectMetric = document.querySelector("#bestSubjectMetric");
const distractedSubjectMetric = document.querySelector("#distractedSubjectMetric");
const longestSessionMetric = document.querySelector("#longestSessionMetric");
const totalDistractionsMetric = document.querySelector("#totalDistractionsMetric");
const totalSessionsMetric = document.querySelector("#totalSessionsMetric");
const topModeMetric = document.querySelector("#topModeMetric");
const latestSubjectMetric = document.querySelector("#latestSubjectMetric");
const studyInsightTitle = document.querySelector("#studyInsightTitle");
const studyInsightText = document.querySelector("#studyInsightText");
const nextActionTitle = document.querySelector("#nextActionTitle");
const nextActionText = document.querySelector("#nextActionText");
const readinessMeterFill = document.querySelector("#readinessMeterFill");

const pendingTasksMetric = document.querySelector("#pendingTasksMetric");
const highPriorityTasksMetric = document.querySelector("#highPriorityTasksMetric");
const completedTasksMetric = document.querySelector("#completedTasksMetric");
const nextStudyTaskTitle = document.querySelector("#nextStudyTaskTitle");
const nextStudyTaskText = document.querySelector("#nextStudyTaskText");

const dailyGoalForm = document.querySelector("#dailyGoalForm");
const dailyGoalInput = document.querySelector("#dailyGoalInput");
const dailyGoalCompleted = document.querySelector("#dailyGoalCompleted");
const dailyGoalTarget = document.querySelector("#dailyGoalTarget");
const dailyGoalBar = document.querySelector("#dailyGoalBar");
const dailyGoalMessage = document.querySelector("#dailyGoalMessage");
const weeklyTotalMetric = document.querySelector("#weeklyTotalMetric");
const weeklyAverageMetric = document.querySelector("#weeklyAverageMetric");
const weeklyBestDayMetric = document.querySelector("#weeklyBestDayMetric");
const weeklyProgressGrid = document.querySelector("#weeklyProgressGrid");

const sessionForm = document.querySelector("#sessionForm");
const subjectInput = document.querySelector("#subjectInput");
const taskInput = document.querySelector("#taskInput");
const modeInput = document.querySelector("#modeInput");
const durationInput = document.querySelector("#durationInput");
const intentionInput = document.querySelector("#intentionInput");
const modeCards = document.querySelectorAll(".mode-card");

const taskForm = document.querySelector("#taskForm");
const taskSubjectInput = document.querySelector("#taskSubjectInput");
const taskTitleInput = document.querySelector("#taskTitleInput");
const taskPriorityInput = document.querySelector("#taskPriorityInput");
const taskMinutesInput = document.querySelector("#taskMinutesInput");
const taskIntentionInput = document.querySelector("#taskIntentionInput");
const taskStatusFilter = document.querySelector("#taskStatusFilter");
const taskPriorityFilter = document.querySelector("#taskPriorityFilter");
const taskSubjectFilter = document.querySelector("#taskSubjectFilter");
const taskList = document.querySelector("#taskList");
const suggestedTaskTitle = document.querySelector("#suggestedTaskTitle");
const suggestedTaskText = document.querySelector("#suggestedTaskText");
const startSuggestedTaskButton = document.querySelector("#startSuggestedTaskButton");

const focusTaskTitle = document.querySelector("#focusTaskTitle");
const focusIntentionText = document.querySelector("#focusIntentionText");
const timerDisplay = document.querySelector("#timerDisplay");
const timerStatusPill = document.querySelector("#timerStatusPill");
const focusStateText = document.querySelector("#focusStateText");
const timerProgressBar = document.querySelector("#timerProgressBar");

const timerStartButton = document.querySelector("#timerStartButton");
const timerPauseButton = document.querySelector("#timerPauseButton");
const timerResetButton = document.querySelector("#timerResetButton");
const endSessionButton = document.querySelector("#endSessionButton");

const distractionForm = document.querySelector("#distractionForm");
const distractionInput = document.querySelector("#distractionInput");
const distractionList = document.querySelector("#distractionList");

const reviewTaskTitle = document.querySelector("#reviewTaskTitle");
const reviewIntentionText = document.querySelector("#reviewIntentionText");
const reviewPlannedMinutes = document.querySelector("#reviewPlannedMinutes");
const reviewCompletedMinutes = document.querySelector("#reviewCompletedMinutes");
const reviewDistractionCount = document.querySelector("#reviewDistractionCount");
const reviewDistractionList = document.querySelector("#reviewDistractionList");
const reviewForm = document.querySelector("#reviewForm");
const taskCompletedInput = document.querySelector("#taskCompletedInput");
const focusQualityInput = document.querySelector("#focusQualityInput");
const completedWorkInput = document.querySelector("#completedWorkInput");
const reflectionInput = document.querySelector("#reflectionInput");
const nextStepInput = document.querySelector("#nextStepInput");
const discardReviewButton = document.querySelector("#discardReviewButton");

const historyFilter = document.querySelector("#historyFilter");
const subjectFilter = document.querySelector("#subjectFilter");
const historyList = document.querySelector("#historyList");
const clearHistoryButton = document.querySelector("#clearHistoryButton");

let savedSessions = loadSessions();
let studyTasks = loadTasks();
let dailyGoalMinutes = loadDailyGoal();
let timerInterval = null;
let timerStatus = "idle";
let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;

const currentSession = {
  subject: "",
  task: "",
  mode: "Quick Focus",
  duration: 25,
  intention: "",
  distractions: [],
  startedAt: null,
  linkedTaskId: null,
};

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
}

function loadSessions() {
  try {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(sessions) ? sessions : [];
  } catch {
    return [];
  }
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSessions));
}

function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY));
    return Array.isArray(tasks) ? tasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(studyTasks));
}

function loadDailyGoal() {
  const storedGoal = Number(localStorage.getItem(DAILY_GOAL_KEY));
  return storedGoal > 0 ? storedGoal : 90;
}

function saveDailyGoal(minutes) {
  dailyGoalMinutes = minutes;
  localStorage.setItem(DAILY_GOAL_KEY, String(minutes));
}

function setTodayLabel() {
  const today = new Date();

  todayLabel.textContent = today.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function showView(viewName) {
  views.forEach((view) => {
    view.classList.toggle("active-view", view.id === viewName);
  });

  viewTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.viewTarget === viewName);
  });

  pageTitle.textContent = pageTitles[viewName] || "FocusRoom";

  if (viewName === "history") {
    renderSubjectFilter();
    renderHistory();
  }

  if (viewName === "queue") {
    renderQueue();
  }

  if (viewName === "dashboard") {
    renderDashboard();
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function formatDateTime(dateInput) {
  return new Date(dateInput).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDateKey(dateInput) {
  const date = new Date(dateInput);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getTodayKey() {
  return getDateKey(new Date());
}

function getWeekStartDate() {
  const date = new Date();
  const day = date.getDay();
  const difference = day === 0 ? 6 : day - 1;

  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - difference);

  return date;
}

function getWeekDays() {
  const start = getWeekStartDate();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);

    return {
      date,
      key: getDateKey(date),
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
    };
  });
}

function calculateCurrentStreak() {
  const completedDays = new Set(savedSessions.map((session) => getDateKey(session.endedAt)));
  const cursor = new Date();
  let streak = 0;

  while (completedDays.has(getDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function getSubjectStats() {
  const stats = {};

  savedSessions.forEach((session) => {
    const subject = session.subject;

    if (!stats[subject]) {
      stats[subject] = {
        subject,
        minutes: 0,
        sessions: 0,
        distractions: 0,
        qualityTotal: 0,
      };
    }

    stats[subject].minutes += session.completedMinutes;
    stats[subject].sessions += 1;
    stats[subject].distractions += session.distractions.length;
    stats[subject].qualityTotal += session.focusQuality;
  });

  return Object.values(stats);
}

function getModeStats() {
  const stats = {};

  savedSessions.forEach((session) => {
    stats[session.mode] = (stats[session.mode] || 0) + 1;
  });

  return Object.entries(stats)
    .map(([mode, count]) => ({ mode, count }))
    .sort((a, b) => b.count - a.count);
}

function getTodaySessions() {
  const todayKey = getTodayKey();

  return savedSessions.filter((session) => getDateKey(session.endedAt) === todayKey);
}

function getTodayFocusMinutes() {
  return getTodaySessions().reduce((total, session) => total + session.completedMinutes, 0);
}

function renderDashboard() {
  const totalFocusMinutes = savedSessions.reduce(
    (total, session) => total + session.completedMinutes,
    0,
  );

  const todaySessions = getTodaySessions();

  const weekStart = getWeekStartDate();
  const weekSessions = savedSessions.filter((session) => new Date(session.endedAt) >= weekStart);
  const weekMinutes = weekSessions.reduce((total, session) => total + session.completedMinutes, 0);

  const totalDistractions = savedSessions.reduce(
    (total, session) => total + session.distractions.length,
    0,
  );

  const averageQuality =
    savedSessions.length === 0
      ? 0
      : savedSessions.reduce((total, session) => total + session.focusQuality, 0) /
        savedSessions.length;

  const streak = calculateCurrentStreak();
  const subjectStats = getSubjectStats();
  const modeStats = getModeStats();

  const bestSubject = [...subjectStats].sort((a, b) => b.minutes - a.minutes)[0];
  const distractedSubject = [...subjectStats].sort((a, b) => b.distractions - a.distractions)[0];
  const longestSession = [...savedSessions].sort(
    (a, b) => b.completedMinutes - a.completedMinutes,
  )[0];
  const topMode = modeStats[0];

  totalFocusMetric.textContent = `${totalFocusMinutes} min`;
  todaySessionsMetric.textContent = `${todaySessions.length} ${
    todaySessions.length === 1 ? "session" : "sessions"
  }`;
  streakMetric.textContent = `${streak} ${streak === 1 ? "day" : "days"}`;
  qualityMetric.textContent = savedSessions.length === 0 ? "—" : `${averageQuality.toFixed(1)}/5`;

  weekFocusMetric.textContent = `${weekMinutes} min`;
  bestSubjectMetric.textContent = bestSubject ? bestSubject.subject : "—";
  distractedSubjectMetric.textContent =
    distractedSubject && distractedSubject.distractions > 0 ? distractedSubject.subject : "—";
  longestSessionMetric.textContent = longestSession ? `${longestSession.completedMinutes} min` : "0 min";

  totalDistractionsMetric.textContent = String(totalDistractions);
  totalSessionsMetric.textContent = String(savedSessions.length);
  topModeMetric.textContent = topMode ? topMode.mode : "—";
  latestSubjectMetric.textContent = savedSessions[0] ? savedSessions[0].subject : "—";

  renderDailyGoal();
  renderWeeklyProgress();
  renderTaskDashboard();
  renderNextAction(todaySessions, bestSubject, distractedSubject, totalDistractions);
}

function renderDailyGoal() {
  const todayMinutes = getTodayFocusMinutes();
  const remainingMinutes = Math.max(0, dailyGoalMinutes - todayMinutes);
  const progress = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));

  dailyGoalInput.value = dailyGoalMinutes;
  dailyGoalCompleted.textContent = `${todayMinutes} min`;
  dailyGoalTarget.textContent = `${dailyGoalMinutes} min`;
  dailyGoalBar.style.width = `${progress}%`;

  if (todayMinutes === 0) {
    dailyGoalMessage.textContent =
      "Start one focus session today to begin your daily progress.";
    return;
  }

  if (todayMinutes >= dailyGoalMinutes) {
    dailyGoalMessage.textContent =
      "Daily goal completed. You can stop confidently or add one light revision session.";
    return;
  }

  dailyGoalMessage.textContent = `${remainingMinutes} min remaining to complete today’s focus goal.`;
}

function renderWeeklyProgress() {
  const weekDays = getWeekDays();

  const dayData = weekDays.map((day) => {
    const minutes = savedSessions
      .filter((session) => getDateKey(session.endedAt) === day.key)
      .reduce((total, session) => total + session.completedMinutes, 0);

    return {
      ...day,
      minutes,
    };
  });

  const weekTotal = dayData.reduce((total, day) => total + day.minutes, 0);
  const weekAverage = Math.round(weekTotal / 7);
  const bestDay = [...dayData].sort((a, b) => b.minutes - a.minutes)[0];
  const maxMinutes = Math.max(...dayData.map((day) => day.minutes), dailyGoalMinutes, 1);

  weeklyTotalMetric.textContent = `${weekTotal} min`;
  weeklyAverageMetric.textContent = `${weekAverage} min`;
  weeklyBestDayMetric.textContent = bestDay && bestDay.minutes > 0 ? bestDay.label : "—";

  weeklyProgressGrid.innerHTML = dayData
    .map((day) => {
      const height = Math.max(4, Math.round((day.minutes / maxMinutes) * 100));

      return `
        <div class="weekly-day">
          <div class="weekly-bar-track">
            <div class="weekly-bar-fill" style="height: ${height}%"></div>
          </div>
          <strong>${escapeHTML(day.label)}</strong>
          <span>${day.minutes} min</span>
        </div>
      `;
    })
    .join("");
}

function renderTaskDashboard() {
  const pendingTasks = studyTasks.filter((task) => task.status !== "Completed");
  const highPriorityTasks = studyTasks.filter(
    (task) => task.priority === "High" && task.status !== "Completed",
  );
  const completedTasks = studyTasks.filter((task) => task.status === "Completed");
  const suggestedTask = getSuggestedTask();

  pendingTasksMetric.textContent = String(pendingTasks.length);
  highPriorityTasksMetric.textContent = String(highPriorityTasks.length);
  completedTasksMetric.textContent = String(completedTasks.length);

  if (!suggestedTask) {
    nextStudyTaskTitle.textContent = "—";
    nextStudyTaskText.textContent = "Add a task to unlock your next suggested study action.";
    return;
  }

  nextStudyTaskTitle.textContent = suggestedTask.subject;
  nextStudyTaskText.textContent = suggestedTask.title;
}

function renderNextAction(todaySessions, bestSubject, distractedSubject, totalDistractions) {
  const todayMinutes = getTodayFocusMinutes();
  const suggestedTask = getSuggestedTask();

  if (savedSessions.length === 0 && !suggestedTask) {
    nextActionTitle.textContent = "Plan your first study sprint";
    nextActionText.textContent =
      "Start with one small task, one clear intention, and one honest reflection.";
    studyInsightTitle.textContent = "Complete a session to unlock insights.";
    studyInsightText.textContent =
      "FocusRoom will analyze your saved study sessions and suggest what to improve next.";
    readinessMeterFill.style.width = "35%";
    return;
  }

  if (suggestedTask && todayMinutes < dailyGoalMinutes) {
    nextActionTitle.textContent = `Start ${suggestedTask.subject}`;
    nextActionText.textContent = suggestedTask.title;
    readinessMeterFill.style.width = `${Math.max(
      40,
      Math.round((todayMinutes / dailyGoalMinutes) * 100),
    )}%`;
  } else if (todayMinutes < dailyGoalMinutes) {
    const remaining = dailyGoalMinutes - todayMinutes;

    nextActionTitle.textContent = `${remaining} min left for today’s goal`;
    nextActionText.textContent =
      "Start a focused session now to move closer to your daily target.";
    readinessMeterFill.style.width = `${Math.max(
      40,
      Math.round((todayMinutes / dailyGoalMinutes) * 100),
    )}%`;
  } else {
    nextActionTitle.textContent = "Daily goal completed";
    nextActionText.textContent =
      "You have completed today’s focus target. Save energy or do a light revision block.";
    readinessMeterFill.style.width = "100%";
  }

  if (todaySessions.length === 0) {
    studyInsightTitle.textContent = "Your next win is consistency.";
    studyInsightText.textContent =
      "Complete one session today to continue building momentum.";
    return;
  }

  if (distractedSubject && distractedSubject.distractions > 0) {
    studyInsightTitle.textContent = `${distractedSubject.subject} needs a cleaner focus setup.`;
    studyInsightText.textContent = `You logged ${distractedSubject.distractions} distraction${
      distractedSubject.distractions === 1 ? "" : "s"
    } in ${distractedSubject.subject}. Try shorter sessions, remove phone access, and write a tighter intention.`;
    return;
  }

  if (bestSubject) {
    studyInsightTitle.textContent = `${bestSubject.subject} is your strongest study area.`;
    studyInsightText.textContent = `You have completed ${bestSubject.minutes} minutes in ${bestSubject.subject}. Keep using the same focus routine for other subjects.`;
    return;
  }

  if (totalDistractions === 0) {
    studyInsightTitle.textContent = "Strong focus pattern detected.";
    studyInsightText.textContent =
      "You have saved sessions without logging distractions. Keep your study environment consistent.";
  }
}

function getSuggestedTask() {
  return [...studyTasks]
    .filter((task) => task.status !== "Completed")
    .sort((a, b) => {
      const priorityDifference = priorityWeight[b.priority] - priorityWeight[a.priority];

      if (priorityDifference !== 0) return priorityDifference;

      if (a.status === "In Progress" && b.status !== "In Progress") return -1;
      if (b.status === "In Progress" && a.status !== "In Progress") return 1;

      return new Date(a.createdAt) - new Date(b.createdAt);
    })[0];
}

function renderQueue() {
  renderTaskSubjectFilter();
  renderSuggestedTask();
  renderTaskList();
  renderTaskDashboard();
}

function renderSuggestedTask() {
  const suggestedTask = getSuggestedTask();

  if (!suggestedTask) {
    suggestedTaskTitle.textContent = "No task available yet";
    suggestedTaskText.textContent =
      "Add a study task and FocusRoom will suggest what to work on next.";
    startSuggestedTaskButton.disabled = true;
    startSuggestedTaskButton.dataset.taskId = "";
    return;
  }

  suggestedTaskTitle.textContent = `${suggestedTask.subject} — ${suggestedTask.title}`;
  suggestedTaskText.textContent = `${suggestedTask.priority} priority • ${suggestedTask.estimatedMinutes} min • ${suggestedTask.status}`;
  startSuggestedTaskButton.disabled = false;
  startSuggestedTaskButton.dataset.taskId = suggestedTask.id;
}

function renderTaskSubjectFilter() {
  const currentValue = taskSubjectFilter.value;
  const subjects = [...new Set(studyTasks.map((task) => task.subject))].sort();

  taskSubjectFilter.innerHTML = `
    <option value="all">All Subjects</option>
    ${subjects.map((subject) => `<option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>`).join("")}
  `;

  if (subjects.includes(currentValue)) {
    taskSubjectFilter.value = currentValue;
  }
}

function getFilteredTasks() {
  const selectedStatus = taskStatusFilter.value;
  const selectedPriority = taskPriorityFilter.value;
  const selectedSubject = taskSubjectFilter.value;

  let tasks = [...studyTasks];

  if (selectedStatus !== "all") {
    tasks = tasks.filter((task) => task.status === selectedStatus);
  }

  if (selectedPriority !== "all") {
    tasks = tasks.filter((task) => task.priority === selectedPriority);
  }

  if (selectedSubject !== "all") {
    tasks = tasks.filter((task) => task.subject === selectedSubject);
  }

  return tasks.sort((a, b) => {
    if (a.status === "Completed" && b.status !== "Completed") return 1;
    if (b.status === "Completed" && a.status !== "Completed") return -1;

    const priorityDifference = priorityWeight[b.priority] - priorityWeight[a.priority];

    if (priorityDifference !== 0) return priorityDifference;

    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function renderTaskList() {
  const tasks = getFilteredTasks();

  if (studyTasks.length === 0) {
    taskList.innerHTML = `
      <div class="history-empty-card">
        <span>0</span>
        <strong>No study tasks yet</strong>
        <p>Add your first task to start planning focused study sessions.</p>
      </div>
    `;
    return;
  }

  if (tasks.length === 0) {
    taskList.innerHTML = `
      <div class="history-empty-card">
        <span>0</span>
        <strong>No tasks match this filter</strong>
        <p>Try another filter or add a new study task.</p>
      </div>
    `;
    return;
  }

  taskList.innerHTML = tasks
    .map((task) => {
      const priorityClass = `task-priority-${task.priority.toLowerCase()}`;
      const isCompleted = task.status === "Completed";

      return `
        <article class="task-card ${priorityClass}">
          <div>
            <h4>${escapeHTML(task.subject)} — ${escapeHTML(task.title)}</h4>
            <p>${escapeHTML(task.intention)}</p>

            <div class="task-meta">
              <span class="task-pill">${escapeHTML(task.priority)} Priority</span>
              <span class="task-pill">${escapeHTML(task.status)}</span>
              <span class="task-pill">${task.estimatedMinutes} min</span>
              <span class="task-pill">Created ${formatDateTime(task.createdAt)}</span>
            </div>
          </div>

          <div class="task-actions">
            <button class="solid-button" data-task-action="start" data-task-id="${task.id}" ${
              isCompleted ? "disabled" : ""
            }>
              Start
            </button>

            <button class="outline-button" data-task-action="complete" data-task-id="${task.id}" ${
              isCompleted ? "disabled" : ""
            }>
              Mark Done
            </button>

            <button class="outline-button" data-task-action="reopen" data-task-id="${task.id}" ${
              isCompleted ? "" : "disabled"
            }>
              Reopen
            </button>

            <button class="danger-button" data-task-action="delete" data-task-id="${task.id}">
              Delete
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function handleTaskFormSubmit(event) {
  event.preventDefault();

  const subject = taskSubjectInput.value.trim();
  const title = taskTitleInput.value.trim();
  const intention = taskIntentionInput.value.trim();
  const priority = taskPriorityInput.value;
  const estimatedMinutes = Number(taskMinutesInput.value);

  if (!subject || !title || !intention || !estimatedMinutes) {
    alert("Please fill subject, task title, estimated minutes, and intention.");
    return;
  }

  const task = {
    id: createId(),
    subject,
    title,
    intention,
    priority,
    estimatedMinutes,
    status: "Not Started",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
  };

  studyTasks.unshift(task);
  saveTasks();

  taskForm.reset();
  taskPriorityInput.value = "Medium";
  taskMinutesInput.value = 25;

  renderDashboard();
  renderQueue();
}

function updateTaskStatus(taskId, status) {
  studyTasks = studyTasks.map((task) => {
    if (task.id !== taskId) return task;

    return {
      ...task,
      status,
      updatedAt: new Date().toISOString(),
      completedAt: status === "Completed" ? new Date().toISOString() : null,
    };
  });

  saveTasks();
  renderDashboard();
  renderQueue();
}

function deleteTask(taskId) {
  const shouldDelete = confirm("Delete this study task? This cannot be undone.");

  if (!shouldDelete) return;

  studyTasks = studyTasks.filter((task) => task.id !== taskId);
  saveTasks();

  renderDashboard();
  renderQueue();
}

function startTaskSession(taskId) {
  const task = studyTasks.find((item) => item.id === taskId);

  if (!task || task.status === "Completed") return;

  studyTasks = studyTasks.map((item) => {
    if (item.id !== taskId) return item;

    return {
      ...item,
      status: "In Progress",
      updatedAt: new Date().toISOString(),
    };
  });

  saveTasks();

  const mode = task.estimatedMinutes >= 45 ? "Deep Work" : "Quick Focus";

  stopTimer();

  currentSession.subject = task.subject;
  currentSession.task = task.title;
  currentSession.mode = mode;
  currentSession.duration = task.estimatedMinutes;
  currentSession.intention = task.intention;
  currentSession.distractions = [];
  currentSession.startedAt = null;
  currentSession.linkedTaskId = task.id;

  subjectInput.value = task.subject;
  taskInput.value = task.title;
  modeInput.value = mode;
  durationInput.value = task.estimatedMinutes;
  intentionInput.value = task.intention;

  totalSeconds = task.estimatedMinutes * 60;
  remainingSeconds = totalSeconds;
  timerStatus = "idle";

  updateFocusRoomPreview();
  updateTimerControls();
  renderDashboard();
  renderQueue();
  showView("focus");
}

function handleTaskListClick(event) {
  const button = event.target.closest("[data-task-action]");

  if (!button) return;

  const taskId = button.dataset.taskId;
  const action = button.dataset.taskAction;

  if (action === "start") {
    startTaskSession(taskId);
    return;
  }

  if (action === "complete") {
    updateTaskStatus(taskId, "Completed");
    return;
  }

  if (action === "reopen") {
    updateTaskStatus(taskId, "Not Started");
    return;
  }

  if (action === "delete") {
    deleteTask(taskId);
  }
}

function startSuggestedTask() {
  const taskId = startSuggestedTaskButton.dataset.taskId;

  if (!taskId) return;

  startTaskSession(taskId);
}

function updateLinkedTaskAfterReview(taskId, taskResult) {
  if (!taskId) return;

  const nextStatus = taskResult === "yes" ? "Completed" : "In Progress";

  studyTasks = studyTasks.map((task) => {
    if (task.id !== taskId) return task;

    return {
      ...task,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      completedAt: nextStatus === "Completed" ? new Date().toISOString() : null,
    };
  });

  saveTasks();
}

function updateProgressBar() {
  const elapsedSeconds = totalSeconds - remainingSeconds;
  const progress = totalSeconds === 0 ? 0 : Math.round((elapsedSeconds / totalSeconds) * 100);

  timerProgressBar.style.width = `${progress}%`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(remainingSeconds);
  updateProgressBar();
}

function updateFocusRoomPreview() {
  if (currentSession.task) {
    focusTaskTitle.textContent = `${currentSession.subject} — ${currentSession.task}`;
    focusIntentionText.textContent = currentSession.intention;
  } else {
    focusTaskTitle.textContent = "No session prepared yet";
    focusIntentionText.textContent =
      "Plan a session first so your task and intention appear here.";
  }

  updateTimerDisplay();
  renderDistractions();
}

function updateTimerControls() {
  if (timerStatus === "idle") {
    timerStatusPill.textContent = "Ready";
    timerStartButton.textContent = "Start Timer";
    timerPauseButton.textContent = "Pause";
    timerPauseButton.disabled = true;
    focusStateText.textContent = currentSession.task
      ? "Your focus room is prepared. Start when ready."
      : "Prepare a session, then start the timer.";
  }

  if (timerStatus === "running") {
    timerStatusPill.textContent = "Running";
    timerStartButton.textContent = "Running";
    timerPauseButton.textContent = "Pause";
    timerPauseButton.disabled = false;
    focusStateText.textContent = "Stay with the task. Log distractions, then return quickly.";
  }

  if (timerStatus === "paused") {
    timerStatusPill.textContent = "Paused";
    timerStartButton.textContent = "Resume Timer";
    timerPauseButton.textContent = "Paused";
    timerPauseButton.disabled = true;
    focusStateText.textContent = "Session paused. Resume when you are ready.";
  }

  if (timerStatus === "completed") {
    timerStatusPill.textContent = "Complete";
    timerStartButton.textContent = "Session Complete";
    timerPauseButton.disabled = true;
    focusStateText.textContent = "Session complete. Review and save your work.";
  }
}

function selectMode(mode) {
  currentSession.mode = mode;
  modeInput.value = mode;

  if (mode !== "Custom") {
    durationInput.value = modeDurations[mode];
  }

  modeCards.forEach((card) => {
    card.classList.toggle("active-mode", card.dataset.mode === mode);
  });
}

function prepareSession(event) {
  event.preventDefault();

  const subject = subjectInput.value.trim();
  const task = taskInput.value.trim();
  const intention = intentionInput.value.trim();
  const duration = Number(durationInput.value);

  if (!subject || !task || !intention || !duration) {
    alert("Please fill subject, task, duration, and intention before starting.");
    return;
  }

  stopTimer();

  currentSession.subject = subject;
  currentSession.task = task;
  currentSession.mode = modeInput.value;
  currentSession.duration = duration;
  currentSession.intention = intention;
  currentSession.distractions = [];
  currentSession.startedAt = null;
  currentSession.linkedTaskId = null;

  totalSeconds = duration * 60;
  remainingSeconds = totalSeconds;
  timerStatus = "idle";

  updateFocusRoomPreview();
  updateTimerControls();
  showView("focus");
}

function startTimer() {
  if (!currentSession.task) {
    alert("Plan a session first before starting the timer.");
    showView("setup");
    return;
  }

  if (timerStatus === "completed") {
    return;
  }

  if (!currentSession.startedAt) {
    currentSession.startedAt = new Date().toISOString();
  }

  timerStatus = "running";
  updateTimerControls();

  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    remainingSeconds -= 1;

    if (remainingSeconds <= 0) {
      remainingSeconds = 0;
      completeTimer();
      return;
    }

    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  if (timerStatus !== "running") return;

  stopTimer();
  timerStatus = "paused";
  updateTimerControls();
}

function resetTimer() {
  stopTimer();
  remainingSeconds = totalSeconds;
  timerStatus = "idle";
  currentSession.startedAt = null;
  updateTimerDisplay();
  updateTimerControls();
}

function endSession() {
  if (!currentSession.task) {
    alert("Plan a session first.");
    showView("setup");
    return;
  }

  const elapsedSeconds = totalSeconds - remainingSeconds;

  if (elapsedSeconds <= 0) {
    const shouldDiscard = confirm("No study time has been completed yet. Discard this session?");

    if (shouldDiscard) {
      resetCurrentSession();
      showView("setup");
    }

    return;
  }

  const shouldReview = confirm("End this focus session and move to review?");

  if (!shouldReview) return;

  stopTimer();
  openReview();
}

function completeTimer() {
  stopTimer();
  timerStatus = "completed";
  updateTimerDisplay();
  updateTimerControls();
  openReview();
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function getCompletedMinutes() {
  const elapsedSeconds = totalSeconds - remainingSeconds;
  const elapsedMinutes = Math.ceil(elapsedSeconds / 60);

  return Math.max(1, Math.min(currentSession.duration, elapsedMinutes));
}

function openReview() {
  const completedMinutes = getCompletedMinutes();

  reviewTaskTitle.textContent = `${currentSession.subject} — ${currentSession.task}`;
  reviewIntentionText.textContent = currentSession.intention;
  reviewPlannedMinutes.textContent = `${currentSession.duration} min`;
  reviewCompletedMinutes.textContent = `${completedMinutes} min`;
  reviewDistractionCount.textContent = String(currentSession.distractions.length);

  if (currentSession.distractions.length === 0) {
    reviewDistractionList.innerHTML = "<li>No distractions logged.</li>";
  } else {
    reviewDistractionList.innerHTML = currentSession.distractions
      .map((item) => `<li><strong>${escapeHTML(item.time)}</strong> — ${escapeHTML(item.note)}</li>`)
      .join("");
  }

  taskCompletedInput.value = remainingSeconds === 0 ? "yes" : "partial";
  focusQualityInput.value = currentSession.distractions.length > 2 ? "3" : "4";
  completedWorkInput.value = "";
  reflectionInput.value = "";
  nextStepInput.value = "";

  showView("review");
}

function saveSessionReview(event) {
  event.preventDefault();

  const completedWork = completedWorkInput.value.trim();
  const reflection = reflectionInput.value.trim();
  const nextStep = nextStepInput.value.trim();

  if (!completedWork || !reflection || !nextStep) {
    alert("Please fill completed work, reflection, and next step before saving.");
    return;
  }

  const taskResult = taskCompletedInput.value;

  const savedSession = {
    id: createId(),
    linkedTaskId: currentSession.linkedTaskId,
    subject: currentSession.subject,
    task: currentSession.task,
    mode: currentSession.mode,
    plannedMinutes: currentSession.duration,
    completedMinutes: getCompletedMinutes(),
    intention: currentSession.intention,
    taskResult,
    focusQuality: Number(focusQualityInput.value),
    completedWork,
    reflection,
    nextStep,
    distractions: [...currentSession.distractions],
    startedAt: currentSession.startedAt || new Date().toISOString(),
    endedAt: new Date().toISOString(),
  };

  savedSessions.unshift(savedSession);
  saveSessions();

  updateLinkedTaskAfterReview(currentSession.linkedTaskId, taskResult);

  resetCurrentSession();
  renderDashboard();
  renderSubjectFilter();
  renderHistory();
  renderQueue();
  showView("history");
}

function discardReview() {
  const shouldDiscard = confirm("Discard this session review? It will not be saved.");

  if (!shouldDiscard) return;

  resetCurrentSession();
  showView("setup");
}

function resetCurrentSession() {
  stopTimer();

  currentSession.subject = "";
  currentSession.task = "";
  currentSession.mode = "Quick Focus";
  currentSession.duration = 25;
  currentSession.intention = "";
  currentSession.distractions = [];
  currentSession.startedAt = null;
  currentSession.linkedTaskId = null;

  totalSeconds = 25 * 60;
  remainingSeconds = totalSeconds;
  timerStatus = "idle";

  sessionForm.reset();
  selectMode("Quick Focus");
  updateFocusRoomPreview();
  updateTimerControls();
}

function logDistraction(event) {
  event.preventDefault();

  if (!currentSession.task) {
    alert("Prepare a session first before logging distractions.");
    showView("setup");
    return;
  }

  const note = distractionInput.value.trim();

  if (!note) return;

  const distraction = {
    id: createId(),
    note,
    time: new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  currentSession.distractions.push(distraction);
  distractionInput.value = "";

  renderDistractions();
}

function renderDistractions() {
  if (currentSession.distractions.length === 0) {
    distractionList.innerHTML = "<li>No distractions logged for this session.</li>";
    return;
  }

  distractionList.innerHTML = currentSession.distractions
    .map((item) => `<li><strong>${escapeHTML(item.time)}</strong> — ${escapeHTML(item.note)}</li>`)
    .join("");
}

function renderSubjectFilter() {
  const currentValue = subjectFilter.value;
  const subjects = [...new Set(savedSessions.map((session) => session.subject))].sort();

  subjectFilter.innerHTML = `
    <option value="all">All Subjects</option>
    ${subjects.map((subject) => `<option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>`).join("")}
  `;

  if (subjects.includes(currentValue)) {
    subjectFilter.value = currentValue;
  }
}

function getFilteredSessions() {
  const filter = historyFilter.value;
  const selectedSubject = subjectFilter.value;
  const todayKey = getTodayKey();
  const weekStart = getWeekStartDate();

  let sessions = [...savedSessions];

  if (filter === "today") {
    sessions = sessions.filter((session) => getDateKey(session.endedAt) === todayKey);
  }

  if (filter === "week") {
    sessions = sessions.filter((session) => new Date(session.endedAt) >= weekStart);
  }

  if (filter === "high-quality") {
    sessions = sessions.filter((session) => session.focusQuality >= 4);
  }

  if (filter === "distracted") {
    sessions = sessions.filter((session) => session.distractions.length > 0);
  }

  if (selectedSubject !== "all") {
    sessions = sessions.filter((session) => session.subject === selectedSubject);
  }

  return sessions;
}

function renderHistory() {
  const sessions = getFilteredSessions();

  if (savedSessions.length === 0) {
    historyList.innerHTML = `
      <div class="history-empty-card">
        <span>0</span>
        <strong>No completed sessions yet</strong>
        <p>Finish a focus session to start building your local study record.</p>
      </div>
    `;
    return;
  }

  if (sessions.length === 0) {
    historyList.innerHTML = `
      <div class="history-empty-card">
        <span>0</span>
        <strong>No sessions match this filter</strong>
        <p>Try another filter or complete a new focus session.</p>
      </div>
    `;
    return;
  }

  historyList.innerHTML = sessions
    .map(
      (session) => `
        <article class="session-card">
          <div>
            <h4>${escapeHTML(session.subject)} — ${escapeHTML(session.task)}</h4>
            <p>${escapeHTML(session.completedWork)}</p>
            <p><strong>Reflection:</strong> ${escapeHTML(session.reflection)}</p>
            <p><strong>Next step:</strong> ${escapeHTML(session.nextStep)}</p>

            <div class="session-meta">
              <span class="session-pill">${formatDateTime(session.endedAt)}</span>
              <span class="session-pill">${escapeHTML(session.mode)}</span>
              <span class="session-pill">${session.completedMinutes}/${session.plannedMinutes} min</span>
              <span class="session-pill">${session.distractions.length} distractions</span>
              <span class="session-pill">${escapeHTML(session.taskResult)}</span>
            </div>
          </div>

          <div class="session-score">
            <strong>${session.focusQuality}/5</strong>
            <span>Focus Quality</span>
            <button class="danger-button" data-delete-session="${session.id}">Delete</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function deleteSession(sessionId) {
  const shouldDelete = confirm("Delete this saved session? This cannot be undone.");

  if (!shouldDelete) return;

  savedSessions = savedSessions.filter((session) => session.id !== sessionId);
  saveSessions();

  renderDashboard();
  renderSubjectFilter();
  renderHistory();
}

function clearHistory() {
  if (savedSessions.length === 0) return;

  const shouldClear = confirm("Clear all saved focus sessions? This cannot be undone.");

  if (!shouldClear) return;

  savedSessions = [];
  saveSessions();

  subjectFilter.value = "all";
  renderDashboard();
  renderSubjectFilter();
  renderHistory();
}

function handleDailyGoalSave(event) {
  event.preventDefault();

  const goal = Number(dailyGoalInput.value);

  if (!goal || goal < 15) {
    alert("Please set a daily goal of at least 15 minutes.");
    return;
  }

  saveDailyGoal(goal);
  renderDashboard();
}

viewTargetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showView(button.dataset.viewTarget);
  });
});

modeCards.forEach((card) => {
  card.addEventListener("click", () => {
    selectMode(card.dataset.mode);
  });
});

modeInput.addEventListener("change", () => {
  selectMode(modeInput.value);
});

sessionForm.addEventListener("submit", prepareSession);
taskForm.addEventListener("submit", handleTaskFormSubmit);
taskStatusFilter.addEventListener("change", renderTaskList);
taskPriorityFilter.addEventListener("change", renderTaskList);
taskSubjectFilter.addEventListener("change", renderTaskList);
taskList.addEventListener("click", handleTaskListClick);
startSuggestedTaskButton.addEventListener("click", startSuggestedTask);

timerStartButton.addEventListener("click", startTimer);
timerPauseButton.addEventListener("click", pauseTimer);
timerResetButton.addEventListener("click", resetTimer);
endSessionButton.addEventListener("click", endSession);
distractionForm.addEventListener("submit", logDistraction);
reviewForm.addEventListener("submit", saveSessionReview);
discardReviewButton.addEventListener("click", discardReview);
historyFilter.addEventListener("change", renderHistory);
subjectFilter.addEventListener("change", renderHistory);
clearHistoryButton.addEventListener("click", clearHistory);
dailyGoalForm.addEventListener("submit", handleDailyGoalSave);

historyList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-session]");

  if (!deleteButton) return;

  deleteSession(deleteButton.dataset.deleteSession);
});

setTodayLabel();
selectMode("Quick Focus");
updateFocusRoomPreview();
updateTimerControls();
renderSubjectFilter();
renderDashboard();
renderHistory();
renderQueue();
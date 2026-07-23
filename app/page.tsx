"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
<<<<<<< HEAD
import { supabase, TaskRow, WeekSummaryRow } from "@/lib/supabase";
=======
import { supabase, TaskRow, WeekSummaryRow, TimeLog, TimeLogRow } from "@/lib/supabase";
>>>>>>> 05c2699 (kawo 2.0@)

// ============== TYPES ==============
interface Task {
  id: string;
  description: string;
  assignedTo: "Dagim" | "Yeabsira";
  assignedBy: "Dagim" | "Yeabsira";
  priority: "High" | "Medium" | "Low";
  category: string;
  status: "To Do" | "In Progress" | "Done";
  createdAt: string;
  dueDate: string;
  weekId: string;
}

interface WeekSummary {
  weekId: string;
  startDate: string;
  endDate: string;
  dagimTotal: number;
  dagimDone: number;
  yeabsiraTotal: number;
  yeabsiraDone: number;
  acknowledged: boolean;
}

<<<<<<< HEAD
=======
interface ActiveSessions {
  Dagim: { wakeUpTime: string; clockInTime: string } | null;
  Yeabsira: { wakeUpTime: string; clockInTime: string } | null;
}

>>>>>>> 05c2699 (kawo 2.0@)
// ============== HELPERS ==============
const DELETE_PASSWORD = "1234dy";

function getWeekId(date: Date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNum =
    1 +
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
    );
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

function getWeekDates(weekId: string): { start: Date; end: Date } {
  const [yearStr, weekStr] = weekId.split("-W");
  const year = parseInt(yearStr);
  const week = parseInt(weekStr);
  const jan4 = new Date(year, 0, 4);
  const dayOfWeek = jan4.getDay() || 7;
  const monday = new Date(jan4);
  monday.setDate(jan4.getDate() - dayOfWeek + 1 + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { start: monday, end: sunday };
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getDaysDiff(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  return Math.floor((now.getTime() - due.getTime()) / 86400000);
}

<<<<<<< HEAD
=======
function isToday(dateStr: string): boolean {
  const todayStr = new Date().toLocaleDateString();
  const date = new Date(dateStr);
  return date.toLocaleDateString() === todayStr;
}

>>>>>>> 05c2699 (kawo 2.0@)
function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    description: row.description,
    assignedTo: row.assigned_to,
    assignedBy: row.assigned_by,
    priority: row.priority,
    category: row.category,
    status: row.status,
    createdAt: row.created_at,
    dueDate: row.due_date,
    weekId: row.week_id,
  };
}

function rowToSummary(row: WeekSummaryRow): WeekSummary {
  return {
    weekId: row.week_id,
    startDate: row.start_date,
    endDate: row.end_date,
    dagimTotal: row.dagim_total,
    dagimDone: row.dagim_done,
    yeabsiraTotal: row.yeabsira_total,
    yeabsiraDone: row.yeabsira_done,
    acknowledged: row.acknowledged,
  };
}

<<<<<<< HEAD
=======
function rowToTimeLog(row: TimeLogRow): TimeLog {
  return {
    id: row.id,
    userName: row.user_name,
    wakeUpTime: row.wake_up_time,
    clockInTime: row.clock_in_time,
    clockOutTime: row.clock_out_time,
    durationMinutes: row.duration_minutes,
    taskId: row.task_id,
    report: row.report,
    createdAt: row.created_at,
  };
}

function formatDuration(seconds: number): string {
  if (seconds < 0) return "00:00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function formatCountdown(seconds: number): string {
  if (seconds <= 0) return "24h Cycle Ended";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

// Always display in East Africa Time (EAT = UTC+3) so both users see identical times
function formatTimeTo12Hour(dateInput: Date | string): string {
  if (!dateInput) return "";
  const utcMs = new Date(dateInput).getTime();
  // EAT offset: +3 hours
  const eatMs = utcMs + 3 * 60 * 60 * 1000;
  const eatDate = new Date(eatMs);
  let hours = eatDate.getUTCHours();
  const minutes = eatDate.getUTCMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const minStr = String(minutes).padStart(2, '0');
  return `${hours}:${minStr} ${ampm}`;
}

async function getCurrentTime(): Promise<Date> {
  try {
    // Fetch time from reliable public NTP HTTP API to prevent cheating/system-clock mismatch
    const res = await fetch("https://worldtimeapi.org/api/timezone/Etc/UTC", {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) throw new Error("Time API status not OK");
    const data = await res.json();
    return new Date(data.datetime);
  } catch (err) {
    console.warn("Failed to fetch online time, falling back to local system clock:", err);
    return new Date();
  }
}

>>>>>>> 05c2699 (kawo 2.0@)
// ============== MAIN APP ==============
export default function KawoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [weekSummaries, setWeekSummaries] = useState<WeekSummary[]>([]);
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<"dashboard" | "progress" | "history">("dashboard");
=======
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<"dashboard" | "timecard" | "progress" | "history">("dashboard");
>>>>>>> 05c2699 (kawo 2.0@)
  const [showAddTask, setShowAddTask] = useState(false);
  const [showWeekReview, setShowWeekReview] = useState(false);
  const [selectedWeekHistory, setSelectedWeekHistory] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"Dagim" | "Yeabsira">("Dagim");

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [newDesc, setNewDesc] = useState("");
  const [newAssignTo, setNewAssignTo] = useState<"Dagim" | "Yeabsira">("Dagim");
  const [newAssignBy, setNewAssignBy] = useState<"Dagim" | "Yeabsira">("Dagim");
  const [newPriority, setNewPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [newCategory, setNewCategory] = useState("Dev");
  const [newDueDate, setNewDueDate] = useState("");

<<<<<<< HEAD
  const currentWeekId = getWeekId();
  const currentWeekDates = getWeekDates(currentWeekId);

=======
  // CLOCK STATES
  const [activeSessions, setActiveSessions] = useState<ActiveSessions>({ Dagim: null, Yeabsira: null });
  const [activeTimeCardUser, setActiveTimeCardUser] = useState<"Dagim" | "Yeabsira">("Dagim");
  const [wakeUpInput, setWakeUpInput] = useState("07:00");
  // Stores today's wake-up ISO string per user in React state (source of truth for UI)
  const [savedWakeUpTimes, setSavedWakeUpTimes] = useState<{ Dagim: string | null; Yeabsira: string | null }>({ Dagim: null, Yeabsira: null });
  const [, setTick] = useState(0);

  // CLOCK OUT MODAL STATES
  const [showClockOutModal, setShowClockOutModal] = useState(false);
  const [clockOutUser, setClockOutUser] = useState<"Dagim" | "Yeabsira" | null>(null);
  const [clockOutReport, setClockOutReport] = useState("");
  const [clockOutTaskId, setClockOutTaskId] = useState<string>("general");
  const [clockOutDurationHours, setClockOutDurationHours] = useState("0");
  const [clockOutDurationMinutes, setClockOutDurationMinutes] = useState("0");

  // TIME LOG DELETE PASSWORD STATE
  const [deleteLogTarget, setDeleteLogTarget] = useState<TimeLog | null>(null);
  const [deleteLogPassword, setDeleteLogPassword] = useState("");
  const [deleteLogPasswordError, setDeleteLogPasswordError] = useState(false);

  // LOG DETAIL MODAL
  const [viewLogModal, setViewLogModal] = useState<TimeLog | null>(null);

  const currentWeekId = getWeekId();
  const currentWeekDates = getWeekDates(currentWeekId);

  // Fetch Time Logs
  const fetchTimeLogs = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("time_logs")
        .select("*")
        .order("clock_out_time", { ascending: false });
      if (error) throw error;
      if (data) {
        const parsed = data.map(rowToTimeLog);
        setTimeLogs(parsed);
        localStorage.setItem("kawo_time_logs", JSON.stringify(parsed));
      }
    } catch (err) {
      console.warn("Supabase fetchTimeLogs failed, using local storage", err);
      const local = localStorage.getItem("kawo_time_logs");
      if (local) {
        setTimeLogs(JSON.parse(local));
      }
    }
  }, []);

>>>>>>> 05c2699 (kawo 2.0@)
  const fetchData = useCallback(async () => {
    setLoading(true);
    const [tasksRes, summariesRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("week_summaries").select("*").order("week_id", { ascending: false }),
<<<<<<< HEAD
=======
      fetchTimeLogs(),
>>>>>>> 05c2699 (kawo 2.0@)
    ]);
    if (tasksRes.data) setTasks(tasksRes.data.map(rowToTask));
    if (summariesRes.data) setWeekSummaries(summariesRes.data.map(rowToSummary));
    setLoading(false);
<<<<<<< HEAD
  }, []);

  useEffect(() => {
    fetchData();
=======
  }, [fetchTimeLogs]);

  // Load Active Sessions & Tick Timer
  useEffect(() => {
    // Read local active sessions
    const localSes = localStorage.getItem("kawo_active_sessions");
    if (localSes) {
      setActiveSessions(JSON.parse(localSes));
    }

    // Set default Wake Up to 1.5h ago or 07:00
    const now = new Date();
    const wakeDate = new Date(now.getTime() - 1.5 * 60 * 60 * 1000);
    const wakeHHMM = `${String(wakeDate.getHours()).padStart(2, "0")}:${String(wakeDate.getMinutes()).padStart(2, "0")}`;
    setWakeUpInput(wakeHHMM);

    // Hydrate savedWakeUpTimes from localStorage on page load
    const hydratedWakeTimes: { Dagim: string | null; Yeabsira: string | null } = { Dagim: null, Yeabsira: null };
    (["Dagim", "Yeabsira"] as const).forEach((user) => {
      try {
        const saved = localStorage.getItem(`kawo_wakeup_${user}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          const todayStr = new Date().toLocaleDateString();
          if (new Date(parsed.dateStr).toLocaleDateString() === todayStr) {
            hydratedWakeTimes[user] = parsed.wakeUpTime;
          }
        }
      } catch (e) { console.error(e); }
    });
    setSavedWakeUpTimes(hydratedWakeTimes);

    fetchData();

    // Database changes
>>>>>>> 05c2699 (kawo 2.0@)
    const tasksChannel = supabase
      .channel("tasks-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        supabase.from("tasks").select("*").order("created_at", { ascending: false }).then(({ data }) => {
          if (data) setTasks(data.map(rowToTask));
        });
      })
      .subscribe();
<<<<<<< HEAD
=======

>>>>>>> 05c2699 (kawo 2.0@)
    const summariesChannel = supabase
      .channel("summaries-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "week_summaries" }, () => {
        supabase.from("week_summaries").select("*").order("week_id", { ascending: false }).then(({ data }) => {
          if (data) setWeekSummaries(data.map(rowToSummary));
        });
      })
      .subscribe();
<<<<<<< HEAD
    return () => {
      supabase.removeChannel(tasksChannel);
      supabase.removeChannel(summariesChannel);
    };
  }, [fetchData]);
=======

    const timeLogsChannel = supabase
      .channel("time-logs-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "time_logs" }, () => {
        fetchTimeLogs();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(tasksChannel);
      supabase.removeChannel(summariesChannel);
      supabase.removeChannel(timeLogsChannel);
    };
  }, [fetchData, fetchTimeLogs]);

  // Tick interval for active clocks
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);
>>>>>>> 05c2699 (kawo 2.0@)

  useEffect(() => {
    const pastWeekTasks = tasks.filter((t) => t.weekId !== currentWeekId && t.status !== "Done");
    const pastWeekIds = [...new Set(pastWeekTasks.map((t) => t.weekId))];
    const unacknowledged = pastWeekIds.filter(
      (wid) => !weekSummaries.find((s) => s.weekId === wid && s.acknowledged)
    );
    if (unacknowledged.length > 0) setShowWeekReview(true);
  }, [tasks, weekSummaries, currentWeekId]);

  const currentWeekTasks = useMemo(() => tasks.filter((t) => t.weekId === currentWeekId), [tasks, currentWeekId]);

  const getPersonStats = (person: "Dagim" | "Yeabsira") => {
    const personTasks = currentWeekTasks.filter((t) => t.assignedTo === person);
    const total = personTasks.length;
    const done = personTasks.filter((t) => t.status === "Done").length;
    const inProgress = personTasks.filter((t) => t.status === "In Progress").length;
    const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, inProgress, percentage };
  };

  const getAllTimeStats = (person: "Dagim" | "Yeabsira") => {
    const personTasks = tasks.filter((t) => t.assignedTo === person);
    const total = personTasks.length;
    const done = personTasks.filter((t) => t.status === "Done").length;
    const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, percentage };
  };

  const weekHistory = useMemo(() => {
    const weekMap = new Map<string, { dagim: Task[]; yeabsira: Task[] }>();
    tasks.forEach((t) => {
      if (!weekMap.has(t.weekId)) weekMap.set(t.weekId, { dagim: [], yeabsira: [] });
      const week = weekMap.get(t.weekId)!;
      if (t.assignedTo === "Dagim") week.dagim.push(t);
      else week.yeabsira.push(t);
    });
    return Array.from(weekMap.entries())
      .map(([weekId, data]) => ({
        weekId,
        dates: getWeekDates(weekId),
        dagimTotal: data.dagim.length,
        dagimDone: data.dagim.filter((t) => t.status === "Done").length,
        dagimPercent: data.dagim.length > 0 ? Math.round((data.dagim.filter((t) => t.status === "Done").length / data.dagim.length) * 100) : 0,
        yeabsiraTotal: data.yeabsira.length,
        yeabsiraDone: data.yeabsira.filter((t) => t.status === "Done").length,
        yeabsiraPercent: data.yeabsira.length > 0 ? Math.round((data.yeabsira.filter((t) => t.status === "Done").length / data.yeabsira.length) * 100) : 0,
      }))
      .sort((a, b) => b.weekId.localeCompare(a.weekId));
  }, [tasks]);

  const workloadBalance = useMemo(() => {
    const dagimAssigned = currentWeekTasks.filter((t) => t.assignedTo === "Dagim").length;
    const yeabsiraAssigned = currentWeekTasks.filter((t) => t.assignedTo === "Yeabsira").length;
    const total = dagimAssigned + yeabsiraAssigned;
    return {
      dagim: total > 0 ? Math.round((dagimAssigned / total) * 100) : 50,
      yeabsira: total > 0 ? Math.round((yeabsiraAssigned / total) * 100) : 50,
      dagimCount: dagimAssigned,
      yeabsiraCount: yeabsiraAssigned,
    };
  }, [currentWeekTasks]);

  const assignVsDeliver = useMemo(() => {
    const dagimAssignedToOther = tasks.filter((t) => t.assignedBy === "Dagim" && t.assignedTo === "Yeabsira");
    const yeabsiraAssignedToOther = tasks.filter((t) => t.assignedBy === "Yeabsira" && t.assignedTo === "Dagim");
    return {
      dagimGave: dagimAssignedToOther.length,
      dagimGaveCompleted: dagimAssignedToOther.filter((t) => t.status === "Done").length,
      yeabsiraGave: yeabsiraAssignedToOther.length,
      yeabsiraGaveCompleted: yeabsiraAssignedToOther.filter((t) => t.status === "Done").length,
    };
  }, [tasks]);

  const addTask = async () => {
    if (!newDesc.trim()) return;
    const { error } = await supabase.from("tasks").insert({
      description: newDesc.trim(),
      assigned_to: newAssignTo,
      assigned_by: newAssignBy,
      priority: newPriority,
      category: newCategory,
      status: "To Do",
      due_date: newDueDate || currentWeekDates.end.toISOString().split("T")[0],
      week_id: currentWeekId,
    });
    if (!error) {
      setNewDesc("");
      setNewDueDate("");
      setShowAddTask(false);
      fetchData();
    }
  };

  const updateTaskStatus = async (taskId: string, status: "To Do" | "In Progress" | "Done") => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    const { error } = await supabase.from("tasks").update({ status }).eq("id", taskId);
    if (error) fetchData();
  };

  const cycleStatus = (task: Task) => {
    if (task.status === "To Do") updateTaskStatus(task.id, "In Progress");
    else if (task.status === "In Progress") updateTaskStatus(task.id, "Done");
    else updateTaskStatus(task.id, "To Do");
  };

  const openDeleteModal = (task: Task) => {
    setDeleteTarget(task);
    setDeletePassword("");
    setDeleteError(false);
  };

  const closeDeleteModal = () => {
    setDeleteTarget(null);
    setDeletePassword("");
    setDeleteError(false);
    setDeleting(false);
  };

  const confirmDelete = async () => {
    if (deletePassword !== DELETE_PASSWORD) {
      setDeleteError(true);
      return;
    }
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("tasks").delete().eq("id", deleteTarget.id);
    if (!error) {
      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      closeDeleteModal();
      fetchData();
    } else {
      setDeleting(false);
    }
  };

  const acknowledgeWeek = async (weekId: string) => {
    const weekTasks = tasks.filter((t) => t.weekId === weekId);
    const dagimTasks = weekTasks.filter((t) => t.assignedTo === "Dagim");
    const yeabsiraTasks = weekTasks.filter((t) => t.assignedTo === "Yeabsira");
    const dates = getWeekDates(weekId);
    const { error } = await supabase.from("week_summaries").upsert(
      {
        week_id: weekId,
        start_date: dates.start.toISOString().split("T")[0],
        end_date: dates.end.toISOString().split("T")[0],
        dagim_total: dagimTasks.length,
        dagim_done: dagimTasks.filter((t) => t.status === "Done").length,
        yeabsira_total: yeabsiraTasks.length,
        yeabsira_done: yeabsiraTasks.filter((t) => t.status === "Done").length,
        acknowledged: true,
      },
      { onConflict: "week_id" }
    );
    if (!error) {
      setShowWeekReview(false);
      fetchData();
    }
  };

<<<<<<< HEAD
=======
  // CLOCK IN ENGINE ACTIONS
  const resetWakeUpTime = (user: "Dagim" | "Yeabsira") => {
    // Clear both localStorage and React state so UI immediately shows the picker
    localStorage.removeItem(`kawo_wakeup_${user}`);
    setSavedWakeUpTimes((prev) => ({ ...prev, [user]: null }));
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    setWakeUpInput(`${h}:${m}`);
  };

  const getSavedWakeUpTime = (user: "Dagim" | "Yeabsira"): string | null => {
    // React state is the source of truth — no localStorage polling needed
    return savedWakeUpTimes[user];
  };

  const saveWakeUpTime = (user: "Dagim" | "Yeabsira", wakeUpTimeIso: string) => {
    // Persist to localStorage as a backup across page reloads
    if (typeof window !== "undefined") {
      const payload = { dateStr: new Date().toISOString(), wakeUpTime: wakeUpTimeIso };
      localStorage.setItem(`kawo_wakeup_${user}`, JSON.stringify(payload));
    }
    // Also update React state so UI reflects the saved time immediately
    setSavedWakeUpTimes((prev) => ({ ...prev, [user]: wakeUpTimeIso }));
  };

  const saveActiveSessions = (sessions: ActiveSessions) => {
    setActiveSessions(sessions);
    localStorage.setItem("kawo_active_sessions", JSON.stringify(sessions));
  };

  const handleClockIn = async (user: "Dagim" | "Yeabsira") => {
    const now = await getCurrentTime();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    let wakeUpTimeStr: string;
    const savedWakeUp = getSavedWakeUpTime(user);

    if (savedWakeUp) {
      wakeUpTimeStr = savedWakeUp;
    } else {
      const wakeUpDate = new Date(`${year}-${month}-${day}T${wakeUpInput}:00`);
      // Handle waking up prior to midnight crossing
      if (now < wakeUpDate) {
        wakeUpDate.setDate(wakeUpDate.getDate() - 1);
      }
      wakeUpTimeStr = wakeUpDate.toISOString();
      saveWakeUpTime(user, wakeUpTimeStr);
    }

    const updatedSessions = {
      ...activeSessions,
      [user]: {
        wakeUpTime: wakeUpTimeStr,
        clockInTime: now.toISOString(),
      },
    };
    saveActiveSessions(updatedSessions);
  };

  const handleClockOutInitiate = async (user: "Dagim" | "Yeabsira") => {
    const session = activeSessions[user];
    if (!session) return;

    const now = await getCurrentTime();
    const elapsedMs = now.getTime() - new Date(session.clockInTime).getTime();
    const elapsedMinutesTotal = Math.max(0, Math.floor(elapsedMs / 60000));
    const h = Math.floor(elapsedMinutesTotal / 60);
    const m = elapsedMinutesTotal % 60;

    setClockOutUser(user);
    setClockOutReport("");
    setClockOutTaskId("general");
    setClockOutDurationHours(String(h));
    setClockOutDurationMinutes(String(m));
    setShowClockOutModal(true);
  };

  const handleClockOutSubmit = async () => {
    if (!clockOutUser) return;
    const session = activeSessions[clockOutUser];
    if (!session) return;

    const hrVal = parseInt(clockOutDurationHours) || 0;
    const minVal = parseInt(clockOutDurationMinutes) || 0;
    const totalMinutes = hrVal * 60 + minVal;

    const inTime = new Date(session.clockInTime);
    const outTime = new Date(inTime.getTime() + totalMinutes * 60 * 1000);

    const logPayload = {
      userName: clockOutUser,
      wakeUpTime: session.wakeUpTime,
      clockInTime: inTime.toISOString(),
      clockOutTime: outTime.toISOString(),
      durationMinutes: totalMinutes,
      taskId: clockOutTaskId === "general" ? null : clockOutTaskId,
      report: clockOutReport.trim() || "Work session completed",
    };

    // Save Log
    const newId = Math.random().toString(36).substring(2, 9);
    const fullLog: TimeLog = { ...logPayload, id: newId, createdAt: new Date().toISOString() };

    // Optimistic Update
    setTimeLogs((prev) => [fullLog, ...prev]);

    try {
      const { error } = await supabase.from("time_logs").insert({
        user_name: logPayload.userName,
        wake_up_time: logPayload.wakeUpTime,
        clock_in_time: logPayload.clockInTime,
        clock_out_time: logPayload.clockOutTime,
        duration_minutes: logPayload.durationMinutes,
        task_id: logPayload.taskId,
        report: logPayload.report,
      });
      if (error) throw error;
      fetchTimeLogs();
    } catch (err) {
      console.warn("Supabase insert time_log failed, sync local storage fallback", err);
      const local = localStorage.getItem("kawo_time_logs");
      const existing = local ? JSON.parse(local) : [];
      localStorage.setItem("kawo_time_logs", JSON.stringify([fullLog, ...existing]));
    }

    // Reset session for this user
    const updatedSessions = {
      ...activeSessions,
      [clockOutUser]: null,
    };
    saveActiveSessions(updatedSessions);

    setShowClockOutModal(false);
    setClockOutUser(null);
    setClockOutReport("");
  };

  const handleCancelClockOut = () => {
    setShowClockOutModal(false);
    setClockOutUser(null);
  };

  const triggerDeleteLogModal = (log: TimeLog) => {
    setDeleteLogTarget(log);
    setDeleteLogPassword("");
    setDeleteLogPasswordError(false);
  };

  const confirmDeleteTimeLog = async () => {
    if (deleteLogPassword !== DELETE_PASSWORD) {
      setDeleteLogPasswordError(true);
      return;
    }
    if (!deleteLogTarget) return;

    // Filter local state
    setTimeLogs((prev) => prev.filter((l) => l.id !== deleteLogTarget.id));

    try {
      const { error } = await supabase.from("time_logs").delete().eq("id", deleteLogTarget.id);
      if (error) throw error;
      fetchTimeLogs();
    } catch (err) {
      console.warn("Supabase delete time_log failed, fallback storage sync", err);
      const local = localStorage.getItem("kawo_time_logs");
      if (local) {
        const parsed = JSON.parse(local).filter((l: TimeLog) => l.id !== deleteLogTarget.id);
        localStorage.setItem("kawo_time_logs", JSON.stringify(parsed));
      }
    }

    setDeleteLogTarget(null);
    setDeleteLogPassword("");
  };

  // Quota Metrics
  const getDailyQuotaMinutes = (user: "Dagim" | "Yeabsira") => {
    // completed minutes today
    const completed = timeLogs
      .filter((l) => l.userName === user && isToday(l.clockOutTime))
      .reduce((sum, l) => sum + l.durationMinutes, 0);

    // active minutes if currently clocked in
    let active = 0;
    const session = activeSessions[user];
    if (session) {
      const ms = Date.now() - new Date(session.clockInTime).getTime();
      active = Math.max(0, Math.floor(ms / 60000));
    }
    return completed + active;
  };

  const dagimQuotaMinutes = getDailyQuotaMinutes("Dagim");
  const yeabsiraQuotaMinutes = getDailyQuotaMinutes("Yeabsira");
  const QUOTA_TARGET_MINUTES = 8 * 60; // 8 hours

  const getQuotaPercent = (minutes: number) => {
    return Math.min(100, Math.round((minutes / QUOTA_TARGET_MINUTES) * 100));
  };

>>>>>>> 05c2699 (kawo 2.0@)
  const dagimStats = getPersonStats("Dagim");
  const yeabsiraStats = getPersonStats("Yeabsira");

  const priorityColor = (p: string) => {
<<<<<<< HEAD
    if (p === "High") return "text-red-400 bg-red-400/10 border-red-400/30";
    if (p === "Medium") return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
    return "text-green-400 bg-green-400/10 border-green-400/30";
  };

  const statusColor = (s: string) => {
    if (s === "Done") return "text-emerald-400 bg-emerald-400/10";
    if (s === "In Progress") return "text-blue-400 bg-blue-400/10";
    return "text-zinc-400 bg-zinc-400/10";
=======
    if (p === "High") return "text-[#ff3b30] bg-[#ff3b30]/10 border-[#ff3b30]/20";
    if (p === "Medium") return "text-[#ff9500] bg-[#ff9500]/10 border-[#ff9500]/20";
    return "text-[#34c759] bg-[#34c759]/10 border-[#34c759]/20";
  };

  const statusColor = (s: string) => {
    if (s === "Done") return "text-[#34c759] bg-[#34c759]/10 border-[#34c759]/15";
    if (s === "In Progress") return "text-[#0071e3] bg-[#0071e3]/10 border-[#0071e3]/15";
    return "text-[#86868b] bg-zinc-100 border-zinc-200/50";
>>>>>>> 05c2699 (kawo 2.0@)
  };

  const getTimeUntilReset = () => {
    const now = new Date();
    const end = new Date(currentWeekDates.end);
    end.setHours(23, 59, 59, 999);
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) return "Week ended";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return `${days}d ${hours}h`;
  };

  const sortTasks = (taskList: Task[]) => {
    const priorityOrder = { High: 0, Medium: 1, Low: 2 };
    const statusOrder = { "To Do": 0, "In Progress": 1, Done: 2 };
    return [...taskList].sort((a, b) => {
      if (a.status !== b.status) return statusOrder[a.status] - statusOrder[b.status];
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  const dagimTasks = sortTasks(currentWeekTasks.filter((t) => t.assignedTo === "Dagim"));
  const yeabsiraTasks = sortTasks(currentWeekTasks.filter((t) => t.assignedTo === "Yeabsira"));

  // ============== TASK CARD ==============
  const TaskCard = ({ task }: { task: Task }) => {
    const overdue = task.status !== "Done" && getDaysDiff(task.dueDate) > 0;
    const overdueDays = getDaysDiff(task.dueDate);

    return (
      <div
<<<<<<< HEAD
        className={`group relative p-3 sm:p-4 rounded-xl border transition-all ${
          overdue
            ? "border-red-500/30 bg-red-500/5"
            : task.status === "Done"
              ? "border-zinc-800/40 bg-zinc-900/20 opacity-50"
              : task.status === "In Progress"
                ? "border-blue-500/30 bg-blue-500/5"
                : "border-zinc-800 bg-zinc-900/50"
=======
        className={`group relative p-4 rounded-2xl border transition-all ${
          overdue
            ? "border-[#ff3b30]/30 bg-[#ff3b30]/5 shadow-xs"
            : task.status === "Done"
              ? "border-zinc-200 bg-white/40 opacity-60 shadow-none"
              : task.status === "In Progress"
                ? "border-[#0071e3]/20 bg-[#0071e3]/5 shadow-xs"
                : "border-zinc-200/80 bg-white shadow-xs hover:shadow-md hover:border-zinc-300"
>>>>>>> 05c2699 (kawo 2.0@)
        }`}
      >
        {/* Delete button */}
        <button
          onClick={() => openDeleteModal(task)}
<<<<<<< HEAD
          className="absolute top-2 right-2 w-7 h-7 sm:w-6 sm:h-6 rounded-md bg-zinc-800/80 text-zinc-600 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all"
=======
          className="absolute top-3 right-3 w-6 h-6 rounded-lg bg-zinc-100 text-zinc-400 hover:bg-red-50 hover:text-[#ff3b30] flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all border border-zinc-200/40"
>>>>>>> 05c2699 (kawo 2.0@)
          title="Delete task"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

<<<<<<< HEAD
        <div className="flex items-start gap-2 mb-3 pr-8 sm:pr-6">
=======
        <div className="flex items-start gap-3 mb-3 pr-6">
>>>>>>> 05c2699 (kawo 2.0@)
          <button
            onClick={() => cycleStatus(task)}
            className={`w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
              task.status === "Done"
<<<<<<< HEAD
                ? "border-emerald-400 bg-emerald-400"
                : task.status === "In Progress"
                  ? "border-blue-400 bg-blue-400/20"
                  : "border-zinc-600 hover:border-zinc-400"
            }`}
          >
            {task.status === "Done" && (
              <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {task.status === "In Progress" && <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />}
          </button>
          <p className={`text-sm font-medium leading-snug ${task.status === "Done" ? "line-through text-zinc-600" : "text-white"}`}>
=======
                ? "border-[#34c759] bg-[#34c759]"
                : task.status === "In Progress"
                  ? "border-[#0071e3] bg-[#0071e3]/25"
                  : "border-zinc-400 hover:border-zinc-600"
            }`}
          >
            {task.status === "Done" && (
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {task.status === "In Progress" && <div className="w-1.5 h-1.5 bg-[#0071e3] rounded-full" />}
          </button>
          <p className={`text-sm font-semibold leading-snug ${task.status === "Done" ? "line-through text-zinc-400" : "text-[#1d1d1f]"}`}>
>>>>>>> 05c2699 (kawo 2.0@)
            {task.description}
          </p>
        </div>

<<<<<<< HEAD
        <div className="flex gap-1 mb-3">
=======
        <div className="flex gap-1.5 mb-3">
>>>>>>> 05c2699 (kawo 2.0@)
          {(["To Do", "In Progress", "Done"] as const).map((s) => (
            <button
              key={s}
              onClick={() => updateTaskStatus(task.id, s)}
<<<<<<< HEAD
              className={`px-2 py-1.5 sm:py-1 rounded-lg text-[10px] font-semibold transition-all ${
                task.status === s
                  ? s === "Done"
                    ? "bg-emerald-400/20 text-emerald-400 ring-1 ring-emerald-400/30"
                    : s === "In Progress"
                      ? "bg-blue-400/20 text-blue-400 ring-1 ring-blue-400/30"
                      : "bg-zinc-600/20 text-zinc-300 ring-1 ring-zinc-500/30"
                  : "bg-zinc-800/50 text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 active:bg-zinc-700"
=======
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                task.status === s
                  ? s === "Done"
                    ? "bg-[#34c759]/10 text-[#34c759] border-[#34c759]/20"
                    : s === "In Progress"
                      ? "bg-[#0071e3]/10 text-[#0071e3] border-[#0071e3]/20"
                      : "bg-zinc-100 text-zinc-800 border-zinc-200"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-600 hover:bg-zinc-100"
>>>>>>> 05c2699 (kawo 2.0@)
              }`}
            >
              {s}
            </button>
          ))}
        </div>

<<<<<<< HEAD
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${priorityColor(task.priority)}`}>{task.priority}</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-500">{task.category}</span>
          {overdue && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400">{overdueDays}d overdue</span>}
          <span className="text-[10px] text-zinc-700 ml-auto">by {task.assignedBy}</span>
=======
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-100">
          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${priorityColor(task.priority)}`}>{task.priority}</span>
          <span className="px-2 py-0.5 rounded-md text-[9px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200/40">{task.category}</span>
          {overdue && <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-[#ff3b30]/10 text-[#ff3b30]">overdue {overdueDays}d</span>}
          <span className="text-[9px] font-semibold text-zinc-400 ml-auto">By {task.assignedBy}</span>
>>>>>>> 05c2699 (kawo 2.0@)
        </div>
      </div>
    );
  };

  // Task column component
  const TaskColumn = ({ person, tasks: personTasks, stats }: { person: "Dagim" | "Yeabsira"; tasks: Task[]; stats: ReturnType<typeof getPersonStats> }) => (
<<<<<<< HEAD
    <div>
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-black ${person === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>
          {person[0]}
        </div>
        <h3 className="text-base sm:text-lg font-bold text-white">{person}</h3>
        <span className="text-xs text-zinc-600 ml-auto">{stats.done}/{stats.total} done</span>
      </div>
      <div className="space-y-2">
        {personTasks.length === 0 ? (
          <div className="text-center py-10 sm:py-12 border border-dashed border-zinc-800 rounded-xl">
            <p className="text-zinc-700 text-sm">No tasks assigned</p>
=======
    <div className="bg-white/50 border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-center gap-2.5 mb-4 border-b border-zinc-100 pb-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${person === "Dagim" ? "bg-indigo-50 text-indigo-600 border border-indigo-150" : "bg-orange-50 text-orange-600 border border-orange-150"}`}>
          {person[0]}
        </div>
        <h3 className="text-base font-bold text-[#1d1d1f]">{person}</h3>
        <span className="text-xs font-semibold text-zinc-400 ml-auto">{stats.done}/{stats.total} Completed</span>
      </div>
      <div className="space-y-3">
        {personTasks.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-zinc-200 rounded-2xl bg-white/30">
            <p className="text-zinc-400 text-sm">No tasks assigned</p>
>>>>>>> 05c2699 (kawo 2.0@)
          </div>
        ) : (
          personTasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </div>
  );

  // ============== LOADING ==============
  if (loading) {
    return (
<<<<<<< HEAD
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-black font-black text-xl">K</span>
          </div>
          <p className="text-zinc-500 text-sm">Loading KAWO...</p>
=======
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm animate-pulse">
            <span className="text-black font-black text-2xl">K</span>
          </div>
          <p className="text-zinc-400 text-xs font-bold tracking-wider">LOADING KAWO...</p>
>>>>>>> 05c2699 (kawo 2.0@)
        </div>
      </div>
    );
  }

<<<<<<< HEAD
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 md:pb-0">
      {/* ============ DELETE MODAL ============ */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-6 w-full sm:max-w-sm">
            <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="text-center mb-5">
              <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">Delete Task</h3>
              <p className="text-sm text-zinc-400 mb-1">Are you sure?</p>
              <p className="text-sm text-white font-medium bg-zinc-800 rounded-lg px-3 py-2 mt-2">&ldquo;{deleteTarget.description}&rdquo;</p>
              <p className="text-xs text-zinc-600 mt-2">→ {deleteTarget.assignedTo} • {deleteTarget.priority}</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-zinc-400 mb-1.5">Enter password to confirm</label>
=======
  // Active Timer Calculations
  const activeSessionForActiveUser = activeSessions[activeTimeCardUser];
  let elapsedSeconds = 0;
  let remainingAwakeSeconds = 0;
  let awakeProgressPercent = 100;

  if (activeSessionForActiveUser) {
    const clockInMs = new Date(activeSessionForActiveUser.clockInTime).getTime();
    elapsedSeconds = Math.max(0, Math.floor((Date.now() - clockInMs) / 1000));

    const wakeUpMs = new Date(activeSessionForActiveUser.wakeUpTime).getTime();
    const endOfAwakePeriodMs = wakeUpMs + 24 * 60 * 60 * 1000;
    remainingAwakeSeconds = Math.max(0, Math.floor((endOfAwakePeriodMs - Date.now()) / 1000));
    awakeProgressPercent = Math.min(100, Math.max(0, Math.round((remainingAwakeSeconds / (24 * 3600)) * 100)));
  }

  // Active User specific tasks for dropdown
  const activeUserTasks = tasks.filter((t) => t.assignedTo === clockOutUser && t.status !== "Done" && t.weekId === currentWeekId);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] pb-24 md:pb-8 flex flex-col font-sans">
      {/* ============ DELETE MODAL ============ */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md border border-zinc-200 rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center mb-5">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-red-100">
                <svg className="w-6 h-6 text-[#ff3b30]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] mb-1">Delete Task</h3>
              <p className="text-xs text-zinc-500 mb-3">Please enter the security password</p>
              <p className="text-sm font-semibold text-zinc-700 bg-zinc-50 rounded-xl px-3 py-2 border border-zinc-150">&ldquo;{deleteTarget.description}&rdquo;</p>
            </div>
            <div className="mb-4">
>>>>>>> 05c2699 (kawo 2.0@)
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") confirmDelete(); }}
<<<<<<< HEAD
                placeholder="••••••"
                className={`w-full bg-zinc-800 border rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none transition-colors text-base ${deleteError ? "border-red-500" : "border-zinc-700 focus:border-zinc-500"}`}
                autoFocus
              />
              {deleteError && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                  </svg>
                  Wrong password
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={closeDeleteModal} className="flex-1 py-3 sm:py-2.5 bg-zinc-800 text-zinc-300 rounded-xl text-sm font-medium hover:bg-zinc-700 active:bg-zinc-600 transition-colors">Cancel</button>
              <button onClick={confirmDelete} disabled={!deletePassword || deleting} className="flex-1 py-3 sm:py-2.5 bg-red-500/20 text-red-400 rounded-xl text-sm font-bold hover:bg-red-500/30 active:bg-red-500/40 transition-colors border border-red-500/20 disabled:opacity-30">
=======
                placeholder="Enter password"
                className={`w-full bg-zinc-50 border rounded-xl px-4 py-2.5 text-[#1d1d1f] placeholder-zinc-400 focus:bg-white focus:outline-none transition-all text-sm ${deleteError ? "border-[#ff3b30]" : "border-zinc-250 focus:border-zinc-400"}`}
                autoFocus
              />
              {deleteError && (
                <p className="text-[#ff3b30] text-[11px] font-semibold mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                  </svg>
                  Incorrect password
                </p>
              )}
            </div>
            <div className="flex gap-2.5">
              <button onClick={closeDeleteModal} className="flex-1 py-2.5 bg-zinc-100 text-zinc-700 rounded-xl text-xs font-semibold hover:bg-zinc-200 transition-colors border border-zinc-200/40">Cancel</button>
              <button onClick={confirmDelete} disabled={!deletePassword || deleting} className="flex-1 py-2.5 bg-[#ff3b30] text-white rounded-xl text-xs font-bold hover:bg-[#ff453a] transition-colors disabled:opacity-30">
>>>>>>> 05c2699 (kawo 2.0@)
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

<<<<<<< HEAD
      {/* ============ WEEK REVIEW MODAL ============ */}
      {showWeekReview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 w-full sm:max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="text-center mb-6">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Weekly Review</h2>
              <p className="text-sm text-zinc-400">Acknowledge unfinished tasks.</p>
=======
      {/* ============ TIME LOG DELETE PASSWORD MODAL ============ */}
      {deleteLogTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md border border-zinc-200 rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center mb-5">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-red-100">
                <svg className="w-6 h-6 text-[#ff3b30]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] mb-1">Delete Time Log</h3>
              <p className="text-xs text-zinc-500 mb-3">Please enter the security password</p>
              <p className="text-sm font-semibold text-zinc-700 bg-zinc-50 rounded-xl px-3 py-2 border border-zinc-150">&ldquo;{deleteLogTarget.report}&rdquo;</p>
            </div>
            <div className="mb-4">
              <input
                type="password"
                value={deleteLogPassword}
                onChange={(e) => { setDeleteLogPassword(e.target.value); setDeleteLogPasswordError(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") confirmDeleteTimeLog(); }}
                placeholder="Enter password"
                className={`w-full bg-zinc-50 border rounded-xl px-4 py-2.5 text-[#1d1d1f] placeholder-zinc-400 focus:bg-white focus:outline-none transition-all text-sm ${deleteLogPasswordError ? "border-[#ff3b30]" : "border-zinc-250 focus:border-zinc-400"}`}
                autoFocus
              />
              {deleteLogPasswordError && (
                <p className="text-[#ff3b30] text-[11px] font-semibold mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                  </svg>
                  Incorrect password
                </p>
              )}
            </div>
            <div className="flex gap-2.5">
              <button onClick={() => setDeleteLogTarget(null)} className="flex-1 py-2.5 bg-zinc-100 text-zinc-700 rounded-xl text-xs font-semibold hover:bg-zinc-200 transition-colors border border-zinc-200/40">Cancel</button>
              <button onClick={confirmDeleteTimeLog} disabled={!deleteLogPassword} className="flex-1 py-2.5 bg-[#ff3b30] text-white rounded-xl text-xs font-bold hover:bg-[#ff453a] transition-colors disabled:opacity-30">
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ WEEK REVIEW MODAL ============ */}
      {showWeekReview && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md border border-zinc-200 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl max-h-[85vh] overflow-y-auto animate-in fade-in duration-200">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-100">
                <svg className="w-7 h-7 text-[#ff9500]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-[#1d1d1f] mb-1">Weekly Review</h2>
              <p className="text-xs text-zinc-500">Acknowledge incomplete tasks from past weeks.</p>
>>>>>>> 05c2699 (kawo 2.0@)
            </div>
            {(() => {
              const pastWeekIds = [...new Set(tasks.filter((t) => t.weekId !== currentWeekId && t.status !== "Done").map((t) => t.weekId))].filter((wid) => !weekSummaries.find((s) => s.weekId === wid && s.acknowledged));
              return pastWeekIds.map((weekId) => {
                const undone = tasks.filter((t) => t.weekId === weekId && t.status !== "Done");
                return (
<<<<<<< HEAD
                  <div key={weekId} className="bg-zinc-800/50 rounded-xl p-4 mb-4">
                    <p className="text-sm text-zinc-500 mb-2">{weekId}</p>
                    <p className="text-white font-medium mb-1">{undone.length} task{undone.length !== 1 ? "s" : ""} incomplete</p>
                    <div className="space-y-1 mb-3">
                      {undone.slice(0, 5).map((t) => (
                        <p key={t.id} className="text-sm text-zinc-400">• {t.description} <span className="text-zinc-600">→ {t.assignedTo}</span></p>
                      ))}
                    </div>
                    <button onClick={() => acknowledgeWeek(weekId)} className="w-full py-3 sm:py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/30 active:bg-red-500/40 transition-colors border border-red-500/20">
                      I acknowledge this
=======
                  <div key={weekId} className="bg-zinc-50 border border-zinc-150 rounded-2xl p-4 mb-4">
                    <p className="text-xs font-bold text-zinc-400 mb-1.5">{weekId}</p>
                    <p className="text-[#1d1d1f] text-sm font-semibold mb-2">{undone.length} task{undone.length !== 1 ? "s" : ""} incomplete</p>
                    <div className="space-y-1.5 mb-4">
                      {undone.slice(0, 5).map((t) => (
                        <p key={t.id} className="text-xs text-zinc-600 flex items-center gap-1.5">• {t.description} <span className="text-[10px] text-zinc-400 font-semibold">({t.assignedTo})</span></p>
                      ))}
                    </div>
                    <button onClick={() => acknowledgeWeek(weekId)} className="w-full py-2.5 bg-amber-50 text-[#ff9500] border border-[#ff9500]/20 rounded-xl text-xs font-bold hover:bg-amber-100 transition-colors">
                      Acknowledge & Save
>>>>>>> 05c2699 (kawo 2.0@)
                    </button>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* ============ ADD TASK MODAL ============ */}
      {showAddTask && (
<<<<<<< HEAD
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-white">New Task</h2>
              <button onClick={() => setShowAddTask(false)} className="text-zinc-500 hover:text-white transition-colors p-1">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
=======
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md border border-zinc-200 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-5 pb-2 border-b border-zinc-100">
              <h2 className="text-base font-bold text-[#1d1d1f]">Create Task</h2>
              <button onClick={() => setShowAddTask(false)} className="text-zinc-400 hover:text-zinc-600 transition-colors p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
>>>>>>> 05c2699 (kawo 2.0@)
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
<<<<<<< HEAD
                <label className="block text-sm text-zinc-400 mb-1.5">Description</label>
=======
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Description</label>
>>>>>>> 05c2699 (kawo 2.0@)
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What needs to be done?"
<<<<<<< HEAD
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-base placeholder-zinc-600 focus:outline-none focus:border-zinc-500 resize-none"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">By</label>
                  <select value={newAssignBy} onChange={(e) => setNewAssignBy(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 sm:px-4 py-3 text-white text-base focus:outline-none focus:border-zinc-500">
=======
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] placeholder-zinc-400 focus:bg-white focus:outline-none focus:border-zinc-400 resize-none transition-all"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Assigner</label>
                  <select value={newAssignBy} onChange={(e) => setNewAssignBy(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all">
>>>>>>> 05c2699 (kawo 2.0@)
                    <option value="Dagim">Dagim</option>
                    <option value="Yeabsira">Yeabsira</option>
                  </select>
                </div>
                <div>
<<<<<<< HEAD
                  <label className="block text-sm text-zinc-400 mb-1.5">To</label>
                  <select value={newAssignTo} onChange={(e) => setNewAssignTo(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 sm:px-4 py-3 text-white text-base focus:outline-none focus:border-zinc-500">
=======
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Assignee</label>
                  <select value={newAssignTo} onChange={(e) => setNewAssignTo(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all">
>>>>>>> 05c2699 (kawo 2.0@)
                    <option value="Dagim">Dagim</option>
                    <option value="Yeabsira">Yeabsira</option>
                  </select>
                </div>
              </div>
<<<<<<< HEAD
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Priority</label>
                  <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as "High" | "Medium" | "Low")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500">
=======
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Priority</label>
                  <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as "High" | "Medium" | "Low")} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2.5 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all">
>>>>>>> 05c2699 (kawo 2.0@)
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
<<<<<<< HEAD
                  <label className="block text-sm text-zinc-400 mb-1.5">Category</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500">
=======
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Category</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2.5 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all">
>>>>>>> 05c2699 (kawo 2.0@)
                    <option value="Dev">Dev</option>
                    <option value="Design">Design</option>
                    <option value="Personal">Personal</option>
                    <option value="Errands">Errands</option>
                    <option value="Learning">Learning</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
<<<<<<< HEAD
                  <label className="block text-sm text-zinc-400 mb-1.5">Due</label>
                  <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500" />
                </div>
              </div>
              <button onClick={addTask} disabled={!newDesc.trim()} className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 active:bg-zinc-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed mt-2">
                Assign Task
=======
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Due Date</label>
                  <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all" />
                </div>
              </div>
              <button onClick={addTask} disabled={!newDesc.trim()} className="w-full py-3 bg-[#0071e3] text-white font-bold rounded-xl hover:bg-[#0077ed] active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none mt-2 text-sm shadow-xs">
                Create & Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ LOG DETAIL MODAL ============ */}
      {viewLogModal && (() => {
        const modalLog = viewLogModal;
        const linkedTask = tasks.find((t) => t.id === modalLog.taskId);
        const isOwnerDagim = modalLog.userName === "Dagim";
        return (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setViewLogModal(null)}
          >
            <div
              className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-zinc-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Handle bar (mobile) */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 bg-zinc-200 rounded-full" />
              </div>

              {/* Header */}
              <div className={`px-5 pt-4 pb-4 flex items-center justify-between border-b border-zinc-100`}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black ${isOwnerDagim ? "bg-indigo-500" : "bg-orange-500"}`}>
                    {modalLog.userName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-black text-[#1d1d1f]">{modalLog.userName}</p>
                    <p className="text-[10px] text-zinc-400 font-semibold">
                      {formatTimeTo12Hour(modalLog.clockInTime)} &ndash; {formatTimeTo12Hour(modalLog.clockOutTime)}
                      &nbsp;&bull;&nbsp;EAT
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${isOwnerDagim ? "bg-indigo-50 text-indigo-600 border border-indigo-100" : "bg-orange-50 text-orange-600 border border-orange-100"}`}>
                    {formatMinutes(modalLog.durationMinutes)}
                  </span>
                  <button
                    onClick={() => setViewLogModal(null)}
                    className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:bg-zinc-200 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Report body */}
              <div className="px-5 py-4 max-h-[55vh] overflow-y-auto">
                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Report</p>
                <p className="text-sm text-[#1d1d1f] leading-relaxed font-medium whitespace-pre-wrap break-words">
                  {modalLog.report || <span className="italic text-zinc-400">No report written.</span>}
                </p>

                {linkedTask && (
                  <div className="mt-4 pt-4 border-t border-zinc-100">
                    <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Linked Task</p>
                    <div className={`flex items-center gap-2 p-3 rounded-2xl border ${isOwnerDagim ? "bg-indigo-50/50 border-indigo-100" : "bg-orange-50/50 border-orange-100"}`}>
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isOwnerDagim ? "bg-indigo-400" : "bg-orange-400"}`} />
                      <span className="text-xs font-semibold text-[#1d1d1f]">{linkedTask.description}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 pb-5 pt-2">
                <button
                  onClick={() => setViewLogModal(null)}
                  className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold rounded-2xl text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============ CLOCK OUT / REPORT MODAL ============ */}
      {showClockOutModal && clockOutUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md border border-zinc-200 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-100">
              <h2 className="text-base font-bold text-[#1d1d1f]">Clock Out for {clockOutUser}</h2>
              <button onClick={handleCancelClockOut} className="text-zinc-400 hover:text-zinc-600 transition-colors p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Duration adjustments */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Verify Work Duration</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2">
                    <input
                      type="number"
                      value={clockOutDurationHours}
                      onChange={(e) => setClockOutDurationHours(e.target.value)}
                      className="w-full bg-transparent text-sm font-bold text-[#1d1d1f] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-zinc-400 ml-2 font-semibold">Hours</span>
                  </div>
                  <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2">
                    <input
                      type="number"
                      value={clockOutDurationMinutes}
                      onChange={(e) => setClockOutDurationMinutes(e.target.value)}
                      className="w-full bg-transparent text-sm font-bold text-[#1d1d1f] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-zinc-400 ml-2 font-semibold">Mins</span>
                  </div>
                </div>
              </div>

              {/* Task dropdown selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Link to Active Task (Optional)</label>
                <select
                  value={clockOutTaskId}
                  onChange={(e) => setClockOutTaskId(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-[#1d1d1f] focus:bg-white focus:outline-none focus:border-zinc-400 transition-all"
                >
                  <option value="general">General Work / Other</option>
                  {activeUserTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.category}] {t.description.length > 50 ? `${t.description.slice(0, 50)}...` : t.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Report Textarea */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">What did you accomplish?</label>
                <textarea
                  value={clockOutReport}
                  onChange={(e) => setClockOutReport(e.target.value)}
                  placeholder="Describe your progress during this clock-in session..."
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] placeholder-zinc-400 focus:bg-white focus:outline-none focus:border-zinc-400 resize-none transition-all font-medium"
                  rows={6}
                  required
                />
              </div>

              <button
                onClick={handleClockOutSubmit}
                disabled={!clockOutReport.trim()}
                className="w-full py-3 bg-[#0071e3] text-white font-bold rounded-xl hover:bg-[#0077ed] active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none mt-2 text-sm shadow-xs"
              >
                Submit Clock Out & Report
>>>>>>> 05c2699 (kawo 2.0@)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ HEADER ============ */}
<<<<<<< HEAD
      <header className="border-b border-zinc-800/50 sticky top-0 bg-zinc-950/90 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-lg sm:rounded-xl flex items-center justify-center">
                <span className="text-black font-black text-sm sm:text-lg">K</span>
              </div>
              <div>
                <h1 className="text-base sm:text-xl font-black tracking-tight text-white">KAWO</h1>
                <p className="text-[10px] sm:text-xs text-zinc-600 hidden sm:block">Are you doing what you said?</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-2 mr-2 px-3 py-1.5 bg-zinc-900 rounded-lg border border-zinc-800">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-xs text-zinc-400">{currentWeekId} • {formatDate(currentWeekDates.start)} - {formatDate(currentWeekDates.end)}</span>
                <span className="text-xs text-zinc-600">• {getTimeUntilReset()}</span>
              </div>
              {/* Mobile week info */}
              <div className="flex lg:hidden items-center gap-1.5 mr-1 px-2 py-1 bg-zinc-900 rounded-lg border border-zinc-800">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[10px] text-zinc-400">{getTimeUntilReset()}</span>
              </div>
              <button onClick={() => setShowAddTask(true)} className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white text-black font-bold rounded-lg sm:rounded-xl hover:bg-zinc-200 active:bg-zinc-300 transition-colors text-xs sm:text-sm">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Add Task</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>
          {/* Desktop nav */}
          <nav className="hidden md:flex gap-1 mt-3 sm:mt-4">
            {([
              { id: "dashboard" as const, label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
              { id: "progress" as const, label: "Progress", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
              { id: "history" as const, label: "History", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
            ] as const).map((nav) => (
              <button key={nav.id} onClick={() => setCurrentPage(nav.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === nav.id ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"}`}>
=======
      <header className="border-b border-zinc-250/30 sticky top-0 bg-[#f5f5f7]/85 backdrop-blur-md z-45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#1d1d1f] rounded-xl flex items-center justify-center shadow-xs">
                <span className="text-white font-black text-base">K</span>
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-black tracking-tight text-[#1d1d1f] flex items-center gap-1.5">
                  KAWO <span className="text-[10px] bg-zinc-200 text-zinc-600 px-2 py-0.5 rounded-full font-bold">2.0</span>
                </h1>
                <p className="text-[10px] sm:text-xs text-zinc-400 font-semibold">{"Track what you said you'd do."}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-2 mr-2 px-3 py-1.5 bg-white border border-zinc-250/60 rounded-xl shadow-2xs">
                <div className="w-1.5 h-1.5 bg-[#34c759] rounded-full animate-pulse" />
                <span className="text-xs text-zinc-500 font-bold">{currentWeekId} • {formatDate(currentWeekDates.start)} - {formatDate(currentWeekDates.end)}</span>
                <span className="text-xs text-zinc-400 font-medium">({getTimeUntilReset()} left)</span>
              </div>
              <div className="flex lg:hidden items-center gap-1.5 mr-1 px-2.5 py-1 bg-white border border-zinc-200 rounded-xl shadow-2xs">
                <div className="w-1.5 h-1.5 bg-[#34c759] rounded-full animate-pulse" />
                <span className="text-[10px] text-zinc-500 font-bold">{getTimeUntilReset()}</span>
              </div>
              <button onClick={() => setShowAddTask(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0071e3] text-white font-bold rounded-xl hover:bg-[#0077ed] active:scale-[0.98] transition-all text-xs sm:text-sm shadow-xs">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span>Task</span>
              </button>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex gap-1.5 mt-4 border-t border-zinc-200/50 pt-3">
            {([
              { id: "dashboard" as const, label: "Task Board", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
              { id: "timecard" as const, label: "Clock / Quotas", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
              { id: "progress" as const, label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
              { id: "history" as const, label: "Week Archives", icon: "M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" },
            ] as const).map((nav) => (
              <button key={nav.id} onClick={() => setCurrentPage(nav.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${currentPage === nav.id ? "bg-[#1d1d1f] text-white border-[#1d1d1f]" : "text-zinc-500 bg-transparent border-transparent hover:bg-zinc-200/50 hover:text-zinc-800"}`}>
>>>>>>> 05c2699 (kawo 2.0@)
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
                </svg>
                {nav.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ============ CONTENT ============ */}
<<<<<<< HEAD
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* ============ DASHBOARD ============ */}
        {currentPage === "dashboard" && (
          <div className="space-y-4 sm:space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
=======
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex-1 w-full">
        {/* ============ DASHBOARD ============ */}
        {currentPage === "dashboard" && (
          <div className="space-y-5">
            {/* Stat Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
>>>>>>> 05c2699 (kawo 2.0@)
              {(["Dagim", "Yeabsira"] as const).map((person) => {
                const stats = getPersonStats(person);
                const otherStats = getPersonStats(person === "Dagim" ? "Yeabsira" : "Dagim");
                const isLeading = stats.percentage > otherStats.percentage && stats.total > 0;
<<<<<<< HEAD
                return (
                  <div key={person} className={`relative overflow-hidden rounded-xl sm:rounded-2xl border p-3 sm:p-5 ${isLeading ? "border-emerald-500/30 bg-emerald-500/5" : "border-zinc-800 bg-zinc-900/50"}`}>
                    {isLeading && <div className="absolute top-2 right-2 sm:top-3 sm:right-3 px-1.5 sm:px-2 py-0.5 bg-emerald-400/10 rounded"><span className="text-[10px] sm:text-xs font-bold text-emerald-400">LEADING</span></div>}
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base font-black ${person === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>{person[0]}</div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white">{person}</h3>
                        <p className="text-[10px] sm:text-xs text-zinc-500">{stats.done}/{stats.total} • {stats.inProgress} active</p>
                      </div>
                    </div>
                    <p className="text-2xl sm:text-3xl font-black text-white mb-2">{stats.percentage}%</p>
                    <div className="h-1 sm:h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${stats.percentage >= 80 ? "bg-emerald-400" : stats.percentage >= 50 ? "bg-yellow-400" : stats.percentage > 0 ? "bg-red-400" : "bg-zinc-700"}`} style={{ width: `${stats.percentage}%` }} />
=======
                
                // Active session details
                const isClockedIn = !!activeSessions[person];

                return (
                  <div key={person} className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 bg-white shadow-xs ${isLeading ? "ring-2 ring-[#34c759]/40 border-transparent" : "border-zinc-200/80"}`}>
                    {isLeading && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 bg-[#34c759]/10 rounded-full border border-[#34c759]/20">
                        <span className="text-[9px] font-black text-[#34c759]">LEADING</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-black ${person === "Dagim" ? "bg-indigo-50 text-indigo-600 border border-indigo-150" : "bg-orange-50 text-orange-600 border border-orange-150"}`}>{person[0]}</div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#1d1d1f]">{person}</h3>
                          {isClockedIn && (
                            <span className="flex h-2 w-2 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34c759] opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34c759]"></span>
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-400 font-semibold">{stats.done}/{stats.total} Tasks Done • {stats.inProgress} Active</p>
                      </div>
                    </div>
                    
                    <div className="flex items-end justify-between mb-2">
                      <p className="text-2xl font-black text-[#1d1d1f] tracking-tight">{stats.percentage}%</p>
                      {isClockedIn && (
                        <p className="text-[10px] text-[#34c759] font-bold bg-[#34c759]/10 px-2 py-0.5 rounded-md border border-[#34c759]/15">CLOCKED IN</p>
                      )}
                    </div>

                    <div className="h-2 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200/50">
                      <div className={`h-full rounded-full transition-all duration-750 ${stats.percentage >= 80 ? "bg-[#34c759]" : stats.percentage >= 50 ? "bg-[#ff9500]" : stats.percentage > 0 ? "bg-[#ff3b30]" : "bg-zinc-300"}`} style={{ width: `${stats.percentage}%` }} />
>>>>>>> 05c2699 (kawo 2.0@)
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Workload */}
<<<<<<< HEAD
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-3 sm:p-4">
              <h3 className="text-[10px] sm:text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Workload</h3>
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="text-[10px] sm:text-xs font-semibold text-violet-400 w-10 sm:w-16">D ({workloadBalance.dagimCount})</span>
                <div className="flex-1 h-2.5 sm:h-3 bg-zinc-800 rounded-full overflow-hidden flex">
                  <div className="bg-violet-500/50 h-full transition-all duration-500" style={{ width: `${workloadBalance.dagim}%` }} />
                  <div className="bg-orange-500/50 h-full transition-all duration-500" style={{ width: `${workloadBalance.yeabsira}%` }} />
                </div>
                <span className="text-[10px] sm:text-xs font-semibold text-orange-400 w-10 sm:w-24 text-right">Y ({workloadBalance.yeabsiraCount})</span>
              </div>
            </div>

            {/* Mobile: Tab switcher for tasks */}
            <div className="md:hidden">
              <div className="flex bg-zinc-900 rounded-xl p-1 border border-zinc-800 mb-4">
=======
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex justify-between items-center mb-2.5">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider">Weekly Workload Distribution</h3>
                <span className="text-[10px] font-bold text-zinc-500 bg-zinc-150 px-2 py-0.5 rounded-full">Task Counts</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-indigo-600 w-12">Dagim ({workloadBalance.dagimCount})</span>
                <div className="flex-1 h-3 bg-zinc-100 rounded-full overflow-hidden flex border border-zinc-200/50">
                  <div className="bg-indigo-500/80 h-full transition-all duration-500 border-r border-white/40" style={{ width: `${workloadBalance.dagim}%` }} />
                  <div className="bg-orange-500/80 h-full transition-all duration-500" style={{ width: `${workloadBalance.yeabsira}%` }} />
                </div>
                <span className="text-xs font-bold text-orange-600 w-16 text-right">Yeabsira ({workloadBalance.yeabsiraCount})</span>
              </div>
            </div>

            {/* Mobile Tabs Switcher */}
            <div className="md:hidden">
              <div className="flex bg-zinc-200/60 rounded-xl p-1 border border-zinc-250/20 mb-4">
>>>>>>> 05c2699 (kawo 2.0@)
                {(["Dagim", "Yeabsira"] as const).map((person) => (
                  <button
                    key={person}
                    onClick={() => setMobileTab(person)}
<<<<<<< HEAD
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      mobileTab === person ? "bg-zinc-700 text-white" : "text-zinc-500"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${person === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>{person[0]}</div>
                    {person}
                    <span className="text-[10px] text-zinc-600">
                      {getPersonStats(person).done}/{getPersonStats(person).total}
                    </span>
=======
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                      mobileTab === person ? "bg-white text-[#1d1d1f] shadow-xs" : "text-zinc-500"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${person === "Dagim" ? "bg-indigo-50 text-indigo-600" : "bg-orange-50 text-orange-600"}`}>{person[0]}</div>
                    {person}
                    <span className="text-[9px] text-zinc-400 font-semibold">({getPersonStats(person).done}/{getPersonStats(person).total})</span>
>>>>>>> 05c2699 (kawo 2.0@)
                  </button>
                ))}
              </div>
              <TaskColumn
                person={mobileTab}
                tasks={mobileTab === "Dagim" ? dagimTasks : yeabsiraTasks}
                stats={mobileTab === "Dagim" ? dagimStats : yeabsiraStats}
              />
            </div>

<<<<<<< HEAD
            {/* Desktop: Side by side */}
            <div className="hidden md:grid md:grid-cols-2 gap-6">
=======
            {/* Desktop Side-by-Side */}
            <div className="hidden md:grid md:grid-cols-2 gap-5">
>>>>>>> 05c2699 (kawo 2.0@)
              <TaskColumn person="Dagim" tasks={dagimTasks} stats={dagimStats} />
              <TaskColumn person="Yeabsira" tasks={yeabsiraTasks} stats={yeabsiraStats} />
            </div>
          </div>
        )}

<<<<<<< HEAD
        {/* ============ PROGRESS ============ */}
        {currentPage === "progress" && (
          <div className="space-y-6 sm:space-y-8">
            <h2 className="text-xl sm:text-2xl font-black text-white">Weekly Progress</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
=======
        {/* ============ TIME CARD (CLOCK & QUOTAS) ============ */}
        {currentPage === "timecard" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left side: Clocks and quotas */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Daily Quota Tracker Widget */}
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider mb-4">Daily 8-Hour Quotas</h3>
                <div className="space-y-4">
                  {/* Dagim Quota progress */}
                  <div>
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#1d1d1f]">Dagim</span>
                        {!!activeSessions.Dagim && <span className="text-[9px] font-black text-[#34c759] bg-[#34c759]/10 px-1.5 py-0.2 rounded border border-[#34c759]/15 animate-pulse">ACTIVE</span>}
                      </div>
                      <span className="text-xs font-semibold text-zinc-500">
                        {formatMinutes(dagimQuotaMinutes)} / 8h ({getQuotaPercent(dagimQuotaMinutes)}%)
                      </span>
                    </div>
                    <div className="h-3 bg-zinc-100 rounded-full overflow-hidden flex border border-zinc-200/30">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${dagimQuotaMinutes >= QUOTA_TARGET_MINUTES ? "bg-[#34c759]" : "bg-indigo-500"}`}
                        style={{ width: `${getQuotaPercent(dagimQuotaMinutes)}%` }}
                      />
                    </div>
                  </div>

                  {/* Yeabsira Quota progress */}
                  <div>
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#1d1d1f]">Yeabsira</span>
                        {!!activeSessions.Yeabsira && <span className="text-[9px] font-black text-[#34c759] bg-[#34c759]/10 px-1.5 py-0.2 rounded border border-[#34c759]/15 animate-pulse">ACTIVE</span>}
                      </div>
                      <span className="text-xs font-semibold text-zinc-500">
                        {formatMinutes(yeabsiraQuotaMinutes)} / 8h ({getQuotaPercent(yeabsiraQuotaMinutes)}%)
                      </span>
                    </div>
                    <div className="h-3 bg-zinc-100 rounded-full overflow-hidden flex border border-zinc-200/30">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${yeabsiraQuotaMinutes >= QUOTA_TARGET_MINUTES ? "bg-[#34c759]" : "bg-orange-500"}`}
                        style={{ width: `${getQuotaPercent(yeabsiraQuotaMinutes)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Profile Session Control */}
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                <div className="flex justify-between items-center mb-4 border-b border-zinc-100 pb-3">
                  <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider">Clock Console</h3>
                  <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200/40">
                    {(["Dagim", "Yeabsira"] as const).map((user) => (
                      <button
                        key={user}
                        onClick={() => setActiveTimeCardUser(user)}
                        className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${activeTimeCardUser === user ? "bg-white text-[#1d1d1f] shadow-2xs" : "text-zinc-400 hover:text-zinc-600"}`}
                      >
                        {user}
                      </button>
                    ))}
                  </div>
                </div>

                {!activeSessionForActiveUser ? (
                  /* CLOCK IN SCREEN */
                  <div className="space-y-4">
                    {(() => {
                      const savedWakeUp = getSavedWakeUpTime(activeTimeCardUser);
                      return (
                        <div>
                          {savedWakeUp ? (
                            <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-4 text-center mb-3">
                              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">Wake Up Point Today (Saved)</p>
                              <p className="text-xl font-black text-[#1d1d1f]">{formatTimeTo12Hour(savedWakeUp)}</p>
                              <p className="text-[9px] text-zinc-400 font-semibold mt-0.5">East Africa Time</p>
                              <button
                                onClick={() => resetWakeUpTime(activeTimeCardUser)}
                                className="mt-3 flex items-center gap-1 mx-auto text-[10px] font-bold text-zinc-400 hover:text-[#ff3b30] transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Reset Wake-Up Time
                              </button>
                            </div>
                          ) : (
                            <div>
                              <label className="block text-[11px] font-bold text-zinc-500 mb-1.5">Wake Up Point Today</label>
                              <input
                                type="time"
                                value={wakeUpInput}
                                onChange={(e) => setWakeUpInput(e.target.value)}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:border-zinc-400 font-semibold"
                              />
                            </div>
                          )}
                          <p className="text-[10px] text-zinc-400 font-semibold mt-2">
                            * Clock-in time is recorded automatically from the online clock.
                          </p>
                        </div>
                      );
                    })()}
                    <button
                      onClick={() => handleClockIn(activeTimeCardUser)}
                      className={`w-full py-3.5 text-white font-bold rounded-xl active:scale-[0.98] transition-all text-xs tracking-wider shadow-sm flex items-center justify-center gap-1.5 ${
                        activeTimeCardUser === "Dagim" ? "bg-indigo-600 hover:bg-indigo-700" : "bg-orange-600 hover:bg-orange-700"
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      CLOCK IN NOW AS {activeTimeCardUser.toUpperCase()}
                    </button>
                  </div>
                ) : (
                  /* RUNNING SESSION CLOCK */
                  <div className="space-y-5">
                    {/* Visual Gauge of Time Running */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Active Work Session */}
                      <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-150 text-center">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">Active Session duration</p>
                        <p className="text-3xl font-black text-[#1d1d1f] tracking-tight">{formatDuration(elapsedSeconds)}</p>
                        <span className="text-[10px] text-zinc-450 font-bold">Clocked in at {formatTimeTo12Hour(activeSessionForActiveUser.clockInTime)}</span>
                      </div>

                      {/* 24-Hour Cycle Countdown */}
                      <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-150 text-center">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">Awake Day Remaining (24h)</p>
                        <p className={`text-2xl font-black tracking-tight ${remainingAwakeSeconds < 4 * 3600 ? "text-[#ff3b30]" : "text-[#1d1d1f]"}`}>
                          {formatCountdown(remainingAwakeSeconds)}
                        </p>
                        
                        {/* Daylight/Awake Progress Bar */}
                        <div className="w-full h-1.5 bg-zinc-200 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${remainingAwakeSeconds < 4 * 3600 ? "bg-[#ff3b30]" : "bg-[#34c759]"}`}
                            style={{ width: `${awakeProgressPercent}%` }}
                          />
                        </div>
                        <p className="text-[8px] text-zinc-450 font-bold mt-1.5">Starts from wake-up point: {formatTimeTo12Hour(activeSessionForActiveUser.wakeUpTime)}</p>
                      </div>

                    </div>

                    <button
                      onClick={() => handleClockOutInitiate(activeTimeCardUser)}
                      className="w-full py-3.5 bg-[#ff3b30] hover:bg-[#ff453a] text-white font-bold rounded-xl active:scale-[0.98] transition-all text-xs tracking-wider shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      CLOCK OUT & WRITE REPORT
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Right side: Daily logs feed */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs flex flex-col h-[500px]">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider border-b border-zinc-100 pb-3 mb-3">{"Today's Activity Feeds"}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-hidden">
                  
                  {/* Dagim's Column */}
                  <div className="flex flex-col h-full border-b md:border-b-0 md:border-r md:border-zinc-100 pb-3 md:pb-0 md:pr-3 overflow-hidden">
                    <h4 className="text-[11px] font-black text-indigo-650 mb-2.5 flex items-center gap-1.5 flex-shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      {"DAGIM'S REPORTS"}
                    </h4>
                    
                    <div className="overflow-y-auto flex-1 pr-1 space-y-2.5">
                      {timeLogs.filter((l) => l.userName === "Dagim" && isToday(l.clockOutTime)).length === 0 ? (
                        <p className="text-[10px] text-zinc-400 font-bold text-center py-8">No reports today</p>
                      ) : (
                        timeLogs
                          .filter((l) => l.userName === "Dagim" && isToday(l.clockOutTime))
                          .map((log) => {
                            const linkedTask = tasks.find((t) => t.id === log.taskId);
                            return (
                              <div 
                                key={log.id} 
                                onClick={() => setViewLogModal(log)}
                                className="p-3 bg-zinc-50 border border-zinc-150 hover:bg-zinc-100/60 rounded-2xl relative group/log shadow-2xs cursor-pointer transition-all active:scale-[0.98]"
                              >
                                <button
                                  onClick={(e) => { e.stopPropagation(); triggerDeleteLogModal(log); }}
                                  className="absolute top-2 right-2 w-5 h-5 bg-white border border-zinc-200 text-zinc-400 rounded-md flex items-center justify-center sm:opacity-0 sm:group-hover/log:opacity-100 hover:text-[#ff3b30] hover:bg-red-50 transition-all z-10"
                                  title="Delete log"
                                >
                                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                                <div className="flex items-center gap-1.5 mb-1.5 pr-6">
                                  <span className="text-[8px] text-zinc-400 font-bold">{formatTimeTo12Hour(log.clockInTime)} – {formatTimeTo12Hour(log.clockOutTime)}</span>
                                  <span className="ml-auto text-[9px] font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-100">{formatMinutes(log.durationMinutes)}</span>
                                </div>
                                <p className="text-[10px] text-zinc-600 leading-snug font-medium truncate pr-2">{log.report}</p>
                                {linkedTask && (
                                  <div className="inline-flex items-center gap-1 text-[8px] text-zinc-400 bg-white border border-zinc-150 px-1.5 py-0.5 rounded-md font-semibold max-w-full mt-2">
                                    <span className="w-1 h-1 rounded-full bg-indigo-400 flex-shrink-0" />
                                    <span className="truncate">{linkedTask.description}</span>
                                  </div>
                                )}
                                <p className="text-[8px] text-[#0071e3] font-bold mt-1.5">Tap to view full report →</p>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>

                  {/* Yeabsira's Column */}
                  <div className="flex flex-col h-full md:pl-1 overflow-hidden">
                    <h4 className="text-[11px] font-black text-orange-650 mb-2.5 flex items-center gap-1.5 flex-shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                      {"YEABSIRA'S REPORTS"}
                    </h4>
                    
                    <div className="overflow-y-auto flex-1 pr-1 space-y-2.5">
                      {timeLogs.filter((l) => l.userName === "Yeabsira" && isToday(l.clockOutTime)).length === 0 ? (
                        <p className="text-[10px] text-zinc-400 font-bold text-center py-8">No reports today</p>
                      ) : (
                        timeLogs
                          .filter((l) => l.userName === "Yeabsira" && isToday(l.clockOutTime))
                          .map((log) => {
                            const linkedTask = tasks.find((t) => t.id === log.taskId);
                            return (
                              <div 
                                key={log.id} 
                                onClick={() => setViewLogModal(log)}
                                className="p-3 bg-zinc-50 border border-zinc-150 hover:bg-zinc-100/60 rounded-2xl relative group/log shadow-2xs cursor-pointer transition-all active:scale-[0.98]"
                              >
                                <button
                                  onClick={(e) => { e.stopPropagation(); triggerDeleteLogModal(log); }}
                                  className="absolute top-2 right-2 w-5 h-5 bg-white border border-zinc-200 text-zinc-400 rounded-md flex items-center justify-center sm:opacity-0 sm:group-hover/log:opacity-100 hover:text-[#ff3b30] hover:bg-red-50 transition-all z-10"
                                  title="Delete log"
                                >
                                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                                <div className="flex items-center gap-1.5 mb-1.5 pr-6">
                                  <span className="text-[9px] text-zinc-400 font-bold">{formatTimeTo12Hour(log.clockInTime)} – {formatTimeTo12Hour(log.clockOutTime)}</span>
                                  <span className="ml-auto text-[9px] font-black text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md border border-orange-100">{formatMinutes(log.durationMinutes)}</span>
                                </div>
                                <p className="text-[10px] text-zinc-600 leading-snug font-medium truncate pr-2">{log.report}</p>
                                {linkedTask && (
                                  <div className="inline-flex items-center gap-1 text-[8px] text-zinc-400 bg-white border border-zinc-150 px-1.5 py-0.5 rounded-md font-semibold max-w-full mt-2">
                                    <span className="w-1 h-1 rounded-full bg-orange-400 flex-shrink-0" />
                                    <span className="truncate">{linkedTask.description}</span>
                                  </div>
                                )}
                                <p className="text-[8px] text-[#0071e3] font-bold mt-1.5">Tap to view full report →</p>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}

        {/* ============ PROGRESS / ANALYTICS ============ */}
        {currentPage === "progress" && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-[#1d1d1f]">Task & Clock Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
>>>>>>> 05c2699 (kawo 2.0@)
              {(["Dagim", "Yeabsira"] as const).map((person) => {
                const stats = getPersonStats(person);
                const allTime = getAllTimeStats(person);
                const personTasks = currentWeekTasks.filter((t) => t.assignedTo === person);
<<<<<<< HEAD
                return (
                  <div key={person} className="bg-zinc-900/50 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                    <div className="flex items-center gap-3 mb-4 sm:mb-6">
                      <div className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-lg sm:text-xl font-black ${person === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>{person[0]}</div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-white">{person}</h3>
                        <p className="text-xs sm:text-sm text-zinc-500">All-time: {allTime.percentage}%</p>
                      </div>
                    </div>
                    <div className="text-center mb-4 sm:mb-6">
                      <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto">
                        <svg className="w-28 h-28 sm:w-32 sm:h-32 -rotate-90" viewBox="0 0 120 120">
                          <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="8" />
                          <circle cx="60" cy="60" r="52" fill="none" stroke={stats.percentage >= 80 ? "#34d399" : stats.percentage >= 50 ? "#fbbf24" : "#f87171"} strokeWidth="8" strokeDasharray={`${stats.percentage * 3.27} 327`} strokeLinecap="round" className="transition-all duration-1000" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center"><span className="text-2xl sm:text-3xl font-black text-white">{stats.percentage}%</span></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
                      <div className="bg-zinc-800/50 rounded-lg sm:rounded-xl p-2 sm:p-3 text-center"><p className="text-lg sm:text-2xl font-bold text-white">{stats.total}</p><p className="text-[10px] sm:text-xs text-zinc-500">Total</p></div>
                      <div className="bg-zinc-800/50 rounded-lg sm:rounded-xl p-2 sm:p-3 text-center"><p className="text-lg sm:text-2xl font-bold text-emerald-400">{stats.done}</p><p className="text-[10px] sm:text-xs text-zinc-500">Done</p></div>
                      <div className="bg-zinc-800/50 rounded-lg sm:rounded-xl p-2 sm:p-3 text-center"><p className="text-lg sm:text-2xl font-bold text-blue-400">{stats.inProgress}</p><p className="text-[10px] sm:text-xs text-zinc-500">Active</p></div>
                    </div>
                    <div className="space-y-1.5">
                      {personTasks.map((t) => (
                        <div key={t.id} className="flex items-center justify-between py-1.5">
                          <span className={`text-xs sm:text-sm truncate mr-2 ${t.status === "Done" ? "text-zinc-600 line-through" : "text-zinc-300"}`}>{t.description}</span>
                          <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded flex-shrink-0 ${statusColor(t.status)}`}>{t.status}</span>
=======
                const quotaTotalToday = getDailyQuotaMinutes(person);

                return (
                  <div key={person} className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                    <div className="flex items-center gap-3 mb-5 pb-3 border-b border-zinc-100">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black ${person === "Dagim" ? "bg-indigo-50 text-indigo-600 border border-indigo-150" : "bg-orange-50 text-orange-600 border border-orange-150"}`}>{person[0]}</div>
                      <div>
                        <h3 className="text-sm font-bold text-[#1d1d1f]">{person}</h3>
                        <p className="text-[10px] text-zinc-450 font-semibold">Today: {formatMinutes(quotaTotalToday)} • All-time: {allTime.percentage}%</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-6 mb-5">
                      {/* Circular Gauge */}
                      <div className="relative w-28 h-28 flex-shrink-0">
                        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                          <circle cx="60" cy="60" r="52" fill="none" stroke="#f4f4f5" strokeWidth="8" />
                          <circle cx="60" cy="60" r="52" fill="none" stroke={stats.percentage >= 80 ? "#34c759" : stats.percentage >= 50 ? "#ff9500" : "#ff3b30"} strokeWidth="8" strokeDasharray={`${stats.percentage * 3.27} 327`} strokeLinecap="round" className="transition-all duration-1000" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-[#1d1d1f]">{stats.percentage}%</span>
                          <span className="text-[8px] font-bold text-zinc-400">DONE</span>
                        </div>
                      </div>

                      {/* Stat figures */}
                      <div className="grid grid-cols-3 gap-2 w-full">
                        <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-2.5 text-center">
                          <p className="text-base font-bold text-[#1d1d1f]">{stats.total}</p>
                          <p className="text-[9px] text-zinc-400 font-bold">Total</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-2.5 text-center">
                          <p className="text-base font-bold text-[#34c759]">{stats.done}</p>
                          <p className="text-[9px] text-zinc-400 font-bold">Done</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-2.5 text-center">
                          <p className="text-base font-bold text-[#0071e3]">{stats.inProgress}</p>
                          <p className="text-[9px] text-zinc-400 font-bold">Active</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Week Tasks list</p>
                      {personTasks.map((t) => (
                        <div key={t.id} className="flex items-center justify-between py-1.5 border-b border-zinc-50">
                          <span className={`text-xs truncate mr-2 font-medium ${t.status === "Done" ? "text-zinc-400 line-through" : "text-zinc-700"}`}>{t.description}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${statusColor(t.status)}`}>{t.status}</span>
>>>>>>> 05c2699 (kawo 2.0@)
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

<<<<<<< HEAD
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Assigns vs Delivers</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-zinc-800/30 rounded-xl p-3 sm:p-4">
                  <p className="text-xs sm:text-sm text-zinc-400 mb-1 sm:mb-2">Dagim → Yeabsira</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">{assignVsDeliver.dagimGaveCompleted}/{assignVsDeliver.dagimGave} <span className="text-xs sm:text-sm text-zinc-500">done</span></p>
                </div>
                <div className="bg-zinc-800/30 rounded-xl p-3 sm:p-4">
                  <p className="text-xs sm:text-sm text-zinc-400 mb-1 sm:mb-2">Yeabsira → Dagim</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">{assignVsDeliver.yeabsiraGaveCompleted}/{assignVsDeliver.yeabsiraGave} <span className="text-xs sm:text-sm text-zinc-500">done</span></p>
=======
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Assigns vs Delivers */}
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider mb-4 border-b border-zinc-50 pb-2">Assigns vs Delivers</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-4">
                    <p className="text-[10px] font-bold text-zinc-400 mb-1">Dagim → Yeabsira</p>
                    <p className="text-xl font-bold text-[#1d1d1f]">{assignVsDeliver.dagimGaveCompleted}/{assignVsDeliver.dagimGave} <span className="text-xs text-zinc-400 font-semibold">Done</span></p>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-150 rounded-2xl p-4">
                    <p className="text-[10px] font-bold text-zinc-400 mb-1">Yeabsira → Dagim</p>
                    <p className="text-xl font-bold text-[#1d1d1f]">{assignVsDeliver.yeabsiraGaveCompleted}/{assignVsDeliver.yeabsiraGave} <span className="text-xs text-zinc-400 font-semibold">Done</span></p>
                  </div>
                </div>
              </div>

              {/* All-time records */}
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider mb-4 border-b border-zinc-50 pb-2">All-Time statistics</h3>
                <div className="space-y-4">
                  {(["Dagim", "Yeabsira"] as const).map((person) => {
                    const at = getAllTimeStats(person);
                    return (
                      <div key={person}>
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="text-xs font-bold text-[#1d1d1f]">{person}</span>
                          <span className="text-xs text-zinc-400 font-bold">{at.done}/{at.total} Completed • {at.percentage}%</span>
                        </div>
                        <div className="h-2.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-250/20">
                          <div className={`h-full rounded-full transition-all duration-1000 ${at.percentage >= 80 ? "bg-[#34c759]" : at.percentage >= 50 ? "bg-[#ff9500]" : "bg-[#ff3b30]"}`} style={{ width: `${at.percentage}%` }} />
                        </div>
                      </div>
                    );
                  })}
>>>>>>> 05c2699 (kawo 2.0@)
                </div>
              </div>
            </div>

<<<<<<< HEAD
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">All-Time</h3>
              <div className="space-y-3 sm:space-y-4">
                {(["Dagim", "Yeabsira"] as const).map((person) => {
                  const at = getAllTimeStats(person);
                  return (
                    <div key={person}>
                      <div className="flex justify-between mb-1 sm:mb-1.5">
                        <span className="text-xs sm:text-sm font-medium text-zinc-300">{person}</span>
                        <span className="text-xs sm:text-sm text-zinc-500">{at.done}/{at.total} • {at.percentage}%</span>
                      </div>
                      <div className="h-2.5 sm:h-3 bg-zinc-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-1000 ${at.percentage >= 80 ? "bg-emerald-400" : at.percentage >= 50 ? "bg-yellow-400" : "bg-red-400"}`} style={{ width: `${at.percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============ HISTORY ============ */}
        {currentPage === "history" && (
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-xl sm:text-2xl font-black text-white">History</h2>
            {weekHistory.length === 0 ? (
              <div className="text-center py-16"><p className="text-zinc-600">No history yet</p></div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {weekHistory.map((week) => (
                  <div key={week.weekId}>
                    <button onClick={() => setSelectedWeekHistory(selectedWeekHistory === week.weekId ? null : week.weekId)} className={`w-full text-left p-3 sm:p-5 rounded-xl border transition-all ${week.weekId === currentWeekId ? "border-zinc-600 bg-zinc-800/50" : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/30 active:bg-zinc-800/40"}`}>
                      <div className="flex items-center justify-between mb-2 sm:mb-3">
                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-white">{week.weekId}</span>
                          <span className="text-[10px] sm:text-xs text-zinc-600">{formatDate(week.dates.start)} - {formatDate(week.dates.end)}</span>
                          {week.weekId === currentWeekId && <span className="px-1.5 sm:px-2 py-0.5 bg-emerald-400/10 text-emerald-400 text-[10px] sm:text-xs font-bold rounded">NOW</span>}
                        </div>
                        <svg className={`w-4 h-4 sm:w-5 sm:h-5 text-zinc-500 transition-transform flex-shrink-0 ${selectedWeekHistory === week.weekId ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-[10px] sm:text-sm font-bold">D</div>
                          <div>
                            <div className="flex items-center gap-1 sm:gap-2">
                              <span className="text-sm sm:text-lg font-bold text-white">{week.dagimPercent}%</span>
                              <span className="text-[10px] sm:text-xs text-zinc-600">{week.dagimDone}/{week.dagimTotal}</span>
                            </div>
                            <div className="w-16 sm:w-24 h-1 sm:h-1.5 bg-zinc-800 rounded-full mt-1"><div className="h-full bg-violet-400 rounded-full" style={{ width: `${week.dagimPercent}%` }} /></div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-[10px] sm:text-sm font-bold">Y</div>
                          <div>
                            <div className="flex items-center gap-1 sm:gap-2">
                              <span className="text-sm sm:text-lg font-bold text-white">{week.yeabsiraPercent}%</span>
                              <span className="text-[10px] sm:text-xs text-zinc-600">{week.yeabsiraDone}/{week.yeabsiraTotal}</span>
                            </div>
                            <div className="w-16 sm:w-24 h-1 sm:h-1.5 bg-zinc-800 rounded-full mt-1"><div className="h-full bg-orange-400 rounded-full" style={{ width: `${week.yeabsiraPercent}%` }} /></div>
                          </div>
                        </div>
                      </div>
                    </button>
                    {selectedWeekHistory === week.weekId && (
                      <div className="mt-1 sm:mt-2 ml-2 sm:ml-4 p-3 sm:p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl space-y-2">
                        {tasks.filter((t) => t.weekId === week.weekId).sort((a, b) => a.assignedTo.localeCompare(b.assignedTo)).map((t) => (
                          <div key={t.id} className="flex items-center justify-between py-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[8px] sm:text-[10px] font-bold flex-shrink-0 ${t.assignedTo === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>{t.assignedTo[0]}</div>
                              <span className={`text-xs sm:text-sm truncate ${t.status === "Done" ? "text-zinc-600 line-through" : "text-zinc-300"}`}>{t.description}</span>
                            </div>
                            <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded flex-shrink-0 ml-2 ${statusColor(t.status)}`}>{t.status}</span>
=======
          </div>
        )}

        {/* ============ HISTORY / ARCHIVES ============ */}
        {currentPage === "history" && (
          <div className="space-y-5">
            <h2 className="text-xl font-black text-[#1d1d1f]">Archives & Trend</h2>
            
            {weekHistory.length === 0 ? (
              <div className="text-center py-16 bg-white border border-zinc-200 rounded-3xl"><p className="text-zinc-400 text-sm">No archive logs available yet</p></div>
            ) : (
              <div className="space-y-3">
                {weekHistory.map((week) => (
                  <div key={week.weekId} className="bg-white border border-zinc-200/85 rounded-2xl overflow-hidden shadow-2xs">
                    <button onClick={() => setSelectedWeekHistory(selectedWeekHistory === week.weekId ? null : week.weekId)} className={`w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between transition-colors ${selectedWeekHistory === week.weekId ? "bg-zinc-50 border-b border-zinc-100" : "hover:bg-zinc-50/50"}`}>
                      <div className="mb-2 sm:mb-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1d1d1f]">{week.weekId}</span>
                          <span className="text-[10px] text-zinc-400 font-bold">{formatDate(week.dates.start)} - {formatDate(week.dates.end)}</span>
                          {week.weekId === currentWeekId && <span className="px-1.5 py-0.5 bg-[#34c759]/10 text-[#34c759] text-[9px] font-black rounded border border-[#34c759]/15">CURRENT WEEK</span>}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-zinc-400">D</span>
                          <span className="text-xs font-bold text-[#1d1d1f]">{week.dagimPercent}%</span>
                          <span className="text-[10px] text-zinc-400">({week.dagimDone}/{week.dagimTotal})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-zinc-400">Y</span>
                          <span className="text-xs font-bold text-[#1d1d1f]">{week.yeabsiraPercent}%</span>
                          <span className="text-[10px] text-zinc-400">({week.yeabsiraDone}/{week.yeabsiraTotal})</span>
                        </div>
                        <svg className={`w-4 h-4 text-zinc-400 transition-transform ${selectedWeekHistory === week.weekId ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>
                    
                    {selectedWeekHistory === week.weekId && (
                      <div className="p-4 bg-zinc-50/50 space-y-2 border-t border-zinc-100">
                        {tasks.filter((t) => t.weekId === week.weekId).sort((a, b) => a.assignedTo.localeCompare(b.assignedTo)).map((t) => (
                          <div key={t.id} className="flex items-center justify-between py-2 border-b border-zinc-150/40 last:border-b-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black flex-shrink-0 ${t.assignedTo === "Dagim" ? "bg-indigo-50 text-indigo-600" : "bg-orange-50 text-orange-600"}`}>{t.assignedTo[0]}</div>
                              <span className={`text-xs font-medium truncate ${t.status === "Done" ? "text-zinc-400 line-through" : "text-zinc-700"}`}>{t.description}</span>
                            </div>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border flex-shrink-0 ml-2 ${statusColor(t.status)}`}>{t.status}</span>
>>>>>>> 05c2699 (kawo 2.0@)
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {weekHistory.length > 1 && (
<<<<<<< HEAD
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Trend</h3>
                <div className="flex items-end gap-0.5 sm:gap-1 h-28 sm:h-40">
                  {weekHistory.slice().reverse().map((week) => (
                    <div key={week.weekId} className="flex-1 flex gap-px sm:gap-0.5 items-end h-full">
                      <div className="flex-1 bg-violet-500/40 rounded-t-sm transition-all min-w-0" style={{ height: `${Math.max(week.dagimPercent, 3)}%` }} />
                      <div className="flex-1 bg-orange-500/40 rounded-t-sm transition-all min-w-0" style={{ height: `${Math.max(week.yeabsiraPercent, 3)}%` }} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-1 sm:mt-2">
                  {weekHistory.slice().reverse().map((week) => (
                    <span key={week.weekId} className="text-[8px] sm:text-[10px] text-zinc-600 flex-1 text-center">{week.weekId.split("-")[1]}</span>
                  ))}
                </div>
                <div className="flex items-center gap-3 sm:gap-4 mt-2 sm:mt-3 justify-center">
                  <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-violet-500/40 rounded-sm" /><span className="text-[10px] sm:text-xs text-zinc-500">Dagim</span></div>
                  <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-orange-500/40 rounded-sm" /><span className="text-[10px] sm:text-xs text-zinc-500">Yeabsira</span></div>
=======
              <div className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-[#86868b] uppercase tracking-wider mb-4 border-b border-zinc-50 pb-2">Weekly Completion Trends</h3>
                <div className="flex items-end gap-1 h-36 border-b border-zinc-100 pb-1">
                  {weekHistory.slice().reverse().map((week) => (
                    <div key={week.weekId} className="flex-1 flex gap-0.5 items-end h-full justify-center">
                      <div className="w-2.5 bg-indigo-500/70 rounded-t-xs transition-all" style={{ height: `${Math.max(week.dagimPercent, 4)}%` }} title={`Dagim: ${week.dagimPercent}%`} />
                      <div className="w-2.5 bg-orange-500/70 rounded-t-xs transition-all" style={{ height: `${Math.max(week.yeabsiraPercent, 4)}%` }} title={`Yeabsira: ${week.yeabsiraPercent}%`} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  {weekHistory.slice().reverse().map((week) => (
                    <span key={week.weekId} className="text-[9px] font-bold text-zinc-400 flex-1 text-center">{week.weekId.split("-W")[1]}</span>
                  ))}
                </div>
                <div className="flex items-center gap-4 mt-3 justify-center">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-indigo-500/70 rounded-xs" /><span className="text-[10px] font-bold text-zinc-500">Dagim</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-orange-500/70 rounded-xs" /><span className="text-[10px] font-bold text-zinc-500">Yeabsira</span></div>
>>>>>>> 05c2699 (kawo 2.0@)
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ============ MOBILE BOTTOM NAV ============ */}
<<<<<<< HEAD
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800 z-40">
        <div className="flex">
          {([
            { id: "dashboard" as const, label: "Tasks", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
            { id: "progress" as const, label: "Progress", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
            { id: "history" as const, label: "History", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
=======
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-zinc-200 z-45 shadow-lg">
        <div className="flex justify-around py-2">
          {([
            { id: "dashboard" as const, label: "Tasks", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
            { id: "timecard" as const, label: "Time Card", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
            { id: "progress" as const, label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
            { id: "history" as const, label: "Archives", icon: "M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" },
>>>>>>> 05c2699 (kawo 2.0@)
          ] as const).map((nav) => (
            <button
              key={nav.id}
              onClick={() => setCurrentPage(nav.id)}
<<<<<<< HEAD
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                currentPage === nav.id ? "text-white" : "text-zinc-600"
=======
              className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 transition-colors ${
                currentPage === nav.id ? "text-[#0071e3]" : "text-zinc-400"
>>>>>>> 05c2699 (kawo 2.0@)
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
              </svg>
<<<<<<< HEAD
              <span className="text-[10px] font-medium">{nav.label}</span>
            </button>
          ))}
        </div>
        {/* Safe area for iphones */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>

      {/* Desktop footer */}
      <footer className="hidden md:block border-t border-zinc-900 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <p className="text-center text-xs text-zinc-700">KAWO — Built because you kept slacking. No more excuses.</p>
=======
              <span className="text-[9px] font-bold">{nav.label}</span>
            </button>
          ))}
        </div>
        {/* safe areas */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-zinc-200 mt-16 py-6">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs text-zinc-400 font-semibold">KAWO — Track it. Do it. No excuses.</p>
>>>>>>> 05c2699 (kawo 2.0@)
        </div>
      </footer>
    </div>
  );
}
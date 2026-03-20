"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase, TaskRow, WeekSummaryRow } from "@/lib/supabase";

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

// ============== MAIN APP ==============
export default function KawoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [weekSummaries, setWeekSummaries] = useState<WeekSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<"dashboard" | "progress" | "history">("dashboard");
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

  const currentWeekId = getWeekId();
  const currentWeekDates = getWeekDates(currentWeekId);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [tasksRes, summariesRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("week_summaries").select("*").order("week_id", { ascending: false }),
    ]);
    if (tasksRes.data) setTasks(tasksRes.data.map(rowToTask));
    if (summariesRes.data) setWeekSummaries(summariesRes.data.map(rowToSummary));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const tasksChannel = supabase
      .channel("tasks-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        supabase.from("tasks").select("*").order("created_at", { ascending: false }).then(({ data }) => {
          if (data) setTasks(data.map(rowToTask));
        });
      })
      .subscribe();
    const summariesChannel = supabase
      .channel("summaries-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "week_summaries" }, () => {
        supabase.from("week_summaries").select("*").order("week_id", { ascending: false }).then(({ data }) => {
          if (data) setWeekSummaries(data.map(rowToSummary));
        });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(tasksChannel);
      supabase.removeChannel(summariesChannel);
    };
  }, [fetchData]);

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

  const dagimStats = getPersonStats("Dagim");
  const yeabsiraStats = getPersonStats("Yeabsira");

  const priorityColor = (p: string) => {
    if (p === "High") return "text-red-400 bg-red-400/10 border-red-400/30";
    if (p === "Medium") return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
    return "text-green-400 bg-green-400/10 border-green-400/30";
  };

  const statusColor = (s: string) => {
    if (s === "Done") return "text-emerald-400 bg-emerald-400/10";
    if (s === "In Progress") return "text-blue-400 bg-blue-400/10";
    return "text-zinc-400 bg-zinc-400/10";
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
        className={`group relative p-3 sm:p-4 rounded-xl border transition-all ${
          overdue
            ? "border-red-500/30 bg-red-500/5"
            : task.status === "Done"
              ? "border-zinc-800/40 bg-zinc-900/20 opacity-50"
              : task.status === "In Progress"
                ? "border-blue-500/30 bg-blue-500/5"
                : "border-zinc-800 bg-zinc-900/50"
        }`}
      >
        {/* Delete button */}
        <button
          onClick={() => openDeleteModal(task)}
          className="absolute top-2 right-2 w-7 h-7 sm:w-6 sm:h-6 rounded-md bg-zinc-800/80 text-zinc-600 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all"
          title="Delete task"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

        <div className="flex items-start gap-2 mb-3 pr-8 sm:pr-6">
          <button
            onClick={() => cycleStatus(task)}
            className={`w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
              task.status === "Done"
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
            {task.description}
          </p>
        </div>

        <div className="flex gap-1 mb-3">
          {(["To Do", "In Progress", "Done"] as const).map((s) => (
            <button
              key={s}
              onClick={() => updateTaskStatus(task.id, s)}
              className={`px-2 py-1.5 sm:py-1 rounded-lg text-[10px] font-semibold transition-all ${
                task.status === s
                  ? s === "Done"
                    ? "bg-emerald-400/20 text-emerald-400 ring-1 ring-emerald-400/30"
                    : s === "In Progress"
                      ? "bg-blue-400/20 text-blue-400 ring-1 ring-blue-400/30"
                      : "bg-zinc-600/20 text-zinc-300 ring-1 ring-zinc-500/30"
                  : "bg-zinc-800/50 text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 active:bg-zinc-700"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${priorityColor(task.priority)}`}>{task.priority}</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-500">{task.category}</span>
          {overdue && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400">{overdueDays}d overdue</span>}
          <span className="text-[10px] text-zinc-700 ml-auto">by {task.assignedBy}</span>
        </div>
      </div>
    );
  };

  // Task column component
  const TaskColumn = ({ person, tasks: personTasks, stats }: { person: "Dagim" | "Yeabsira"; tasks: Task[]; stats: ReturnType<typeof getPersonStats> }) => (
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
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-black font-black text-xl">K</span>
          </div>
          <p className="text-zinc-500 text-sm">Loading KAWO...</p>
        </div>
      </div>
    );
  }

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
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") confirmDelete(); }}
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
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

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
            </div>
            {(() => {
              const pastWeekIds = [...new Set(tasks.filter((t) => t.weekId !== currentWeekId && t.status !== "Done").map((t) => t.weekId))].filter((wid) => !weekSummaries.find((s) => s.weekId === wid && s.acknowledged));
              return pastWeekIds.map((weekId) => {
                const undone = tasks.filter((t) => t.weekId === weekId && t.status !== "Done");
                return (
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-white">New Task</h2>
              <button onClick={() => setShowAddTask(false)} className="text-zinc-500 hover:text-white transition-colors p-1">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What needs to be done?"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-base placeholder-zinc-600 focus:outline-none focus:border-zinc-500 resize-none"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">By</label>
                  <select value={newAssignBy} onChange={(e) => setNewAssignBy(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 sm:px-4 py-3 text-white text-base focus:outline-none focus:border-zinc-500">
                    <option value="Dagim">Dagim</option>
                    <option value="Yeabsira">Yeabsira</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">To</label>
                  <select value={newAssignTo} onChange={(e) => setNewAssignTo(e.target.value as "Dagim" | "Yeabsira")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 sm:px-4 py-3 text-white text-base focus:outline-none focus:border-zinc-500">
                    <option value="Dagim">Dagim</option>
                    <option value="Yeabsira">Yeabsira</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Priority</label>
                  <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as "High" | "Medium" | "Low")} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500">
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Category</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500">
                    <option value="Dev">Dev</option>
                    <option value="Design">Design</option>
                    <option value="Personal">Personal</option>
                    <option value="Errands">Errands</option>
                    <option value="Learning">Learning</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Due</label>
                  <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2 sm:px-4 py-3 text-white text-sm sm:text-base focus:outline-none focus:border-zinc-500" />
                </div>
              </div>
              <button onClick={addTask} disabled={!newDesc.trim()} className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 active:bg-zinc-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed mt-2">
                Assign Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ HEADER ============ */}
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* ============ DASHBOARD ============ */}
        {currentPage === "dashboard" && (
          <div className="space-y-4 sm:space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {(["Dagim", "Yeabsira"] as const).map((person) => {
                const stats = getPersonStats(person);
                const otherStats = getPersonStats(person === "Dagim" ? "Yeabsira" : "Dagim");
                const isLeading = stats.percentage > otherStats.percentage && stats.total > 0;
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
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Workload */}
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
                {(["Dagim", "Yeabsira"] as const).map((person) => (
                  <button
                    key={person}
                    onClick={() => setMobileTab(person)}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      mobileTab === person ? "bg-zinc-700 text-white" : "text-zinc-500"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${person === "Dagim" ? "bg-violet-500/20 text-violet-400" : "bg-orange-500/20 text-orange-400"}`}>{person[0]}</div>
                    {person}
                    <span className="text-[10px] text-zinc-600">
                      {getPersonStats(person).done}/{getPersonStats(person).total}
                    </span>
                  </button>
                ))}
              </div>
              <TaskColumn
                person={mobileTab}
                tasks={mobileTab === "Dagim" ? dagimTasks : yeabsiraTasks}
                stats={mobileTab === "Dagim" ? dagimStats : yeabsiraStats}
              />
            </div>

            {/* Desktop: Side by side */}
            <div className="hidden md:grid md:grid-cols-2 gap-6">
              <TaskColumn person="Dagim" tasks={dagimTasks} stats={dagimStats} />
              <TaskColumn person="Yeabsira" tasks={yeabsiraTasks} stats={yeabsiraStats} />
            </div>
          </div>
        )}

        {/* ============ PROGRESS ============ */}
        {currentPage === "progress" && (
          <div className="space-y-6 sm:space-y-8">
            <h2 className="text-xl sm:text-2xl font-black text-white">Weekly Progress</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {(["Dagim", "Yeabsira"] as const).map((person) => {
                const stats = getPersonStats(person);
                const allTime = getAllTimeStats(person);
                const personTasks = currentWeekTasks.filter((t) => t.assignedTo === person);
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
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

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
                </div>
              </div>
            </div>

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
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {weekHistory.length > 1 && (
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
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ============ MOBILE BOTTOM NAV ============ */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800 z-40">
        <div className="flex">
          {([
            { id: "dashboard" as const, label: "Tasks", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
            { id: "progress" as const, label: "Progress", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
            { id: "history" as const, label: "History", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
          ] as const).map((nav) => (
            <button
              key={nav.id}
              onClick={() => setCurrentPage(nav.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                currentPage === nav.id ? "text-white" : "text-zinc-600"
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
              </svg>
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
        </div>
      </footer>
    </div>
  );
}
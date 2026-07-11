import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiService } from "../lib/api";
import { Task, TaskStatus, TaskPriority } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  LogOut,
  Plus,
  Search,
  Filter,
  Calendar,
  Trash2,
  Edit2,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Database,
  RefreshCw,
  X,
  Check,
  ClipboardList,
  Info
} from "lucide-react";

export default function Dashboard() {
  const { user, logout, dbStatus, refreshDbStatus } = useAuth();

  // Task states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);

  // Form states (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState<TaskStatus>("pending");
  const [formPriority, setFormPriority] = useState<TaskPriority>("medium");
  const [formDueDate, setFormDueDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Filter/Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Database status states
  const [isRefreshingDb, setIsRefreshingDb] = useState(false);

  // Delete Confirmation states
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // Load Tasks on mount
  const fetchTasks = async () => {
    setIsLoadingTasks(true);
    setTasksError(null);
    try {
      const data = await apiService.getTasks();
      setTasks(data);
    } catch (err: any) {
      console.error(err);
      setTasksError("Failed to fetch tasks. Please reload the dashboard.");
    } finally {
      setIsLoadingTasks(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleManualDbRefresh = async () => {
    setIsRefreshingDb(true);
    await refreshDbStatus();
    await fetchTasks();
    setTimeout(() => setIsRefreshingDb(false), 800);
  };

  // Quick toggle task completion status
  const handleToggleStatus = async (task: Task) => {
    const newStatus: TaskStatus = task.status === "completed" ? "pending" : "completed";
    try {
      const updated = await apiService.updateTask(task.id, { status: newStatus });
      setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error("Failed to toggle task status:", err);
    }
  };

  // Open modal for Creating Task
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setFormTitle("");
    setFormDescription("");
    setFormStatus("pending");
    setFormPriority("medium");
    // Set default due date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setFormDueDate(tomorrow.toISOString().split("T")[0]);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open modal for Editing Task
  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description);
    setFormStatus(task.status);
    setFormPriority(task.priority);
    setFormDueDate(task.dueDate);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Form Submit Handler
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formTitle.trim()) {
      setFormError("Task Title is required.");
      return;
    }
    if (!formDueDate) {
      setFormError("Due Date is required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: formTitle,
        description: formDescription,
        status: formStatus,
        priority: formPriority,
        dueDate: formDueDate,
      };

      if (editingTask) {
        // Update
        const updated = await apiService.updateTask(editingTask.id, payload);
        setTasks(tasks.map((t) => (t.id === editingTask.id ? updated : t)));
      } else {
        // Create
        const created = await apiService.createTask(payload);
        setTasks([created, ...tasks]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.error || "An error occurred while saving the task.");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Handler
  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await apiService.deleteTask(taskToDelete.id);
      setTasks(tasks.filter((t) => t.id !== taskToDelete.id));
      setTaskToDelete(null);
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  // Filtering Logic
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Helpers for styling
  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case "high":
        return "bg-red-50/50 text-red-800 border-red-200/80";
      case "medium":
        return "bg-zinc-100/60 text-zinc-800 border-zinc-200/80";
      case "low":
        return "bg-zinc-50 text-zinc-500 border-zinc-200/40";
    }
  };

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      case "pending":
        return "To Do";
    }
  };

  const isOverdue = (dueDate: string, status: TaskStatus) => {
    if (status === "completed") return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-800 font-sans pb-12">
      {/* 1. Header Navigation Bar */}
      <header className="bg-white border-b border-zinc-200/80 sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-zinc-900 flex items-center justify-center text-white">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-base text-zinc-900 leading-none">TaskMaster</h1>
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest block mt-0.5">DEPLOYMENT INTERNSHIP LAB</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Database status pill */}
            {dbStatus && (
              <div
                onClick={handleManualDbRefresh}
                className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-medium cursor-pointer transition-all select-none hover:bg-zinc-100 ${
                  dbStatus.type === "mongodb"
                    ? "bg-zinc-50 border-zinc-200 text-zinc-800"
                    : "bg-zinc-50 border-zinc-200 text-zinc-600"
                }`}
                title="Click to manually refresh database status"
              >
                <Database className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
                <span className="capitalize font-semibold">{dbStatus.type === "mongodb" ? "MongoDB Atlas" : "Sandbox Database"}</span>
                <RefreshCw className={`w-3 h-3 text-zinc-400 ml-0.5 ${isRefreshingDb ? "animate-spin" : "opacity-60"}`} />
              </div>
            )}

            {/* User profile dropdown info */}
            <div className="flex items-center gap-3 border-l border-zinc-200 pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-zinc-900 leading-none">{user?.name}</p>
                <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{user?.email}</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-800 font-bold text-xs border border-zinc-200">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-all"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Database Banner for Mobile */}
      {dbStatus && (
        <div className="md:hidden max-w-7xl mx-auto px-4 mt-4">
          <div
            onClick={handleManualDbRefresh}
            className={`flex items-center justify-between p-3 rounded-lg border text-xs font-medium cursor-pointer active:bg-zinc-100 ${
              dbStatus.type === "mongodb"
                ? "bg-zinc-50 border-zinc-200 text-zinc-800"
                : "bg-zinc-50 border-zinc-200 text-zinc-600"
            }`}
          >
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-zinc-500" />
              <span>Database: <strong className="capitalize">{dbStatus.type === "mongodb" ? "MongoDB Atlas" : "Sandbox File"}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Refresh</span>
              <RefreshCw className={`w-3 h-3 text-zinc-400 ${isRefreshingDb ? "animate-spin" : ""}`} />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Connection status card banner explanation when running sandbox fallback */}
        {dbStatus && dbStatus.type === "sandbox" && (
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row gap-4 items-start">
            <div className="p-2 rounded-lg bg-zinc-200 text-zinc-800 shrink-0">
              <Info className="w-5 h-5 text-zinc-700" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-zinc-900 leading-snug">
                Adaptive Storage Integration Active (Sandbox Mode)
              </h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                The database connection is running in its <strong>Sandbox Fallback database layer</strong> because no <code>MONGODB_URI</code> is detected in your environment. Any user registration, login, and CRUD task entries you make will persist in a local JSON container database (<code>db_sandbox.json</code>).
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-150 text-[9px] font-mono font-bold text-zinc-600 border border-zinc-200">
                  DB_FILE: db_sandbox.json
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-150 text-[9px] font-mono font-bold text-zinc-600 border border-zinc-200">
                  CONNECTION: LOCAL_FALLBACK
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2. Stat Panels Bento Grid */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* Total Tasks */}
          <div className="bg-white rounded-xl border border-zinc-200/80 p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Tasks</p>
              <h3 className="text-2xl font-bold font-mono text-zinc-900 mt-1">{totalTasks}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-zinc-50 text-zinc-500 flex items-center justify-center border border-zinc-200/40">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white rounded-xl border border-zinc-200/80 p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">To Do</p>
              <h3 className="text-2xl font-bold font-mono text-zinc-900 mt-1">{pendingTasks}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-zinc-50 text-zinc-500 flex items-center justify-center border border-zinc-200/40">
              <Circle className="w-4 h-4 text-zinc-400" />
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-white rounded-xl border border-zinc-200/80 p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">In Progress</p>
              <h3 className="text-2xl font-bold font-mono text-zinc-900 mt-1">{inProgressTasks}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-zinc-50 text-zinc-500 flex items-center justify-center border border-zinc-200/40">
              <Clock className="w-4 h-4 text-zinc-400" />
            </div>
          </div>

          {/* Completed Rate Card with Progress Ring simulation */}
          <div className="bg-zinc-900 rounded-xl p-5 flex items-center justify-between text-white border border-zinc-950">
            <div>
              <p className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider">Completion Rate</p>
              <h3 className="text-2xl font-bold font-mono mt-1">{completionPercentage}%</h3>
              <p className="text-[10px] text-zinc-400 mt-0.5">{completedTasks} of {totalTasks} completed</p>
            </div>
            {/* Small custom visual bar representation */}
            <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="28" cy="28" r="22" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="transparent" />
                <circle
                  cx="28"
                  cy="28"
                  r="22"
                  stroke="#ffffff"
                  strokeWidth="3"
                  fill="transparent"
                  strokeDasharray={138.2}
                  strokeDashoffset={138.2 - (138.2 * completionPercentage) / 100}
                  className="transition-all duration-300 ease-out"
                />
              </svg>
              <span className="absolute text-[10px] font-bold font-mono text-white">{completedTasks}</span>
            </div>
          </div>
        </section>

        {/* 3. Filtering and Control Utility Panel */}
        <section className="bg-white rounded-xl border border-zinc-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search task title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-zinc-900 placeholder-zinc-400 bg-zinc-50/30 font-medium"
            />
          </div>

          <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Filter:</span>
            </div>

            {/* Status Selector */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-zinc-200 bg-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-900 font-semibold text-zinc-700"
            >
              <option value="all">All Statuses</option>
              <option value="pending">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            {/* Priority Selector */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs border border-zinc-200 bg-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-900 font-semibold text-zinc-700"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            {/* Add Task Trigger */}
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Task
            </button>
          </div>
        </section>

        {/* 4. Task List Container */}
        <section className="relative">
          {isLoadingTasks ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-zinc-500 mx-auto mb-3" />
              <p className="text-xs text-zinc-500 font-medium font-mono">Querying database for records...</p>
            </div>
          ) : tasksError ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-8 text-center">
              <AlertTriangle className="w-6 h-6 text-zinc-700 mx-auto mb-3" />
              <p className="text-xs font-bold text-zinc-800 uppercase tracking-wider">{tasksError}</p>
              <button
                onClick={fetchTasks}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 text-xs font-semibold text-zinc-700 rounded-lg bg-zinc-50 hover:bg-zinc-100"
              >
                Retry Database Query
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center flex flex-col items-center">
              <ClipboardList className="w-10 h-10 text-zinc-300 mb-3" />
              <h4 className="font-display font-bold text-zinc-900 text-sm uppercase tracking-wider">No task logs found</h4>
              <p className="text-xs text-zinc-500 mt-1.5 max-w-xs leading-relaxed">
                {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                  ? "No task records match your current filter settings. Try adjusting search queries or filter choices."
                  : "Organize your workflow. Log task descriptions, select priorities, set target dates, and track your work."}
              </p>
              {(searchQuery || statusFilter !== "all" || priorityFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setPriorityFilter("all");
                  }}
                  className="mt-4 px-3 py-1.5 border border-zinc-200 text-[11px] font-bold uppercase tracking-wider text-zinc-700 rounded-lg bg-zinc-50 hover:bg-zinc-100"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className={`bg-white rounded-xl p-5 border transition-all flex flex-col justify-between ${
                      task.status === "completed"
                        ? "border-zinc-200 bg-zinc-50/50 opacity-80"
                        : isOverdue(task.dueDate, task.status)
                        ? "border-red-200 bg-red-50/5"
                        : "border-zinc-200/80"
                    }`}
                  >
                    {/* Upper Card Block */}
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        {/* Quick Checkbox Status Toggle */}
                        <button
                          onClick={() => handleToggleStatus(task)}
                          className="mt-0.5 shrink-0 text-zinc-400 hover:text-zinc-900 transition-colors cursor-pointer"
                          title={task.status === "completed" ? "Mark as Incomplete" : "Mark as Completed"}
                        >
                          {task.status === "completed" ? (
                            <CheckCircle2 className="w-5 h-5 text-zinc-850 fill-zinc-200" />
                          ) : (
                            <Circle className="w-5 h-5 text-zinc-300 hover:border-zinc-500" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <h4
                            className={`font-semibold text-zinc-900 text-sm truncate leading-snug ${
                              task.status === "completed" ? "line-through text-zinc-400 font-medium" : ""
                            }`}
                          >
                            {task.title}
                          </h4>
                          <span className="text-[9px] text-zinc-400 font-mono tracking-tight">ID: {task.id}</span>
                        </div>

                        {/* Priority Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider shrink-0 ${getPriorityColor(
                            task.priority
                          )}`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      {/* Description */}
                      <p
                        className={`text-xs mt-3 leading-relaxed line-clamp-3 ${
                          task.status === "completed" ? "text-zinc-400" : "text-zinc-600"
                        }`}
                      >
                        {task.description || <em className="text-zinc-400 italic font-mono">No criteria provided.</em>}
                      </p>
                    </div>

                    {/* Footer Actions / Info */}
                    <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between">
                      {/* Due date visual badge */}
                      <div
                        className={`flex items-center gap-1.5 text-xs font-medium leading-none ${
                          task.status === "completed"
                            ? "text-zinc-400"
                            : isOverdue(task.dueDate, task.status)
                            ? "text-red-750 font-semibold"
                            : "text-zinc-500"
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="font-mono">{task.dueDate}</span>
                        {isOverdue(task.dueDate, task.status) && (
                          <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-100 text-[8px] uppercase font-bold tracking-wider ml-1">
                            Overdue
                          </span>
                        )}
                      </div>

                      {/* Editing / Deleting Action Bar */}
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => handleOpenEditModal(task)}
                          className="p-1.5 rounded text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                          title="Edit Task Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setTaskToDelete(task)}
                          className="p-1.5 rounded text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      {/* 5. Create / Edit Task Overlay Modal Dialog */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
            />

            {/* Modal Content container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-xl shadow-xs border border-zinc-200 w-full max-w-lg p-6 relative z-10"
            >
              <div className="flex items-center justify-between border-b border-zinc-150 pb-3">
                <h3 className="font-display font-bold text-base text-zinc-900 uppercase tracking-wide">
                  {editingTask ? "Modify Task Record" : "Log Task Record"}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="my-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2.5 text-red-800 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                  <div>
                    <span className="font-semibold">Entry Error:</span> {formError}
                  </div>
                </div>
              )}

              <form onSubmit={handleSaveTask} className="space-y-4 mt-4">
                {/* Title */}
                <div>
                  <label htmlFor="taskTitle" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Task Title *
                  </label>
                  <input
                    id="taskTitle"
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="block w-full px-3.5 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-900 placeholder-zinc-400 bg-zinc-50/20"
                    placeholder="Enter short descriptive action title"
                  />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="taskDesc" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Task Description (Optional)
                  </label>
                  <textarea
                    id="taskDesc"
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="block w-full px-3.5 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-900 placeholder-zinc-400 bg-zinc-50/20"
                    placeholder="Provide full criteria, links, or notes..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Status selection */}
                  <div>
                    <label htmlFor="taskStatus" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Status
                    </label>
                    <select
                      id="taskStatus"
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                      className="block w-full px-2.5 py-2 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 text-xs text-zinc-750 font-semibold"
                    >
                      <option value="pending">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label htmlFor="taskPriority" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Priority
                    </label>
                    <select
                      id="taskPriority"
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                      className="block w-full px-2.5 py-2 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 text-xs text-zinc-750 font-semibold"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label htmlFor="taskDueDate" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Due Date *
                    </label>
                    <input
                      id="taskDueDate"
                      type="date"
                      required
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 text-xs text-zinc-750 font-mono font-semibold"
                    />
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="pt-4 border-t border-zinc-150 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-zinc-200 text-xs font-bold uppercase tracking-wider text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSaving ? "Saving..." : editingTask ? "Save Task" : "Log Task"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Custom Elegant Delete Confirmation Modal */}
      <AnimatePresence>
        {taskToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTaskToDelete(null)}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-xl shadow-xs border border-zinc-200 w-full max-w-sm p-6 relative z-10"
            >
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-10 w-10 rounded-lg bg-zinc-100 text-zinc-900 mb-4 border border-zinc-200">
                  <Trash2 className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-zinc-900 font-sans uppercase tracking-wide">Delete Task Record?</h3>
                <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                  Are you sure you want to permanently delete <strong>"{taskToDelete.title}"</strong>? This action is irreversible.
                </p>
              </div>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setTaskToDelete(null)}
                  className="w-1/2 px-4 py-2 border border-zinc-200 text-xs font-bold uppercase tracking-wider text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  className="w-1/2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

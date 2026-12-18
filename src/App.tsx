import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCheck,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { SubmissionPanel } from './components/SubmissionPanel';
import { TaskComposer } from './components/TaskComposer';
import { TaskRow } from './components/TaskRow';
import {
  Priority,
  SidebarView,
  SubmissionData,
  Task,
  TaskSortOption,
  TaskStatusFilter,
  ThemeMode,
} from './types/todo';
import {
  createSampleTasks,
  DEFAULT_LISTS,
  generateId,
  getPriorityWeight,
  getTodayIsoDate,
  isDueToday,
  isOverdue,
  isUpcoming,
  loadLists,
  loadSubmission,
  loadTasks,
  loadTheme,
  saveLists,
  saveSubmission,
  saveTasks,
  saveTheme,
} from './utils/storage';

interface DeletedTaskUndo {
  task: Task;
  index: number;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [lists, setLists] = useState<string[]>(() => loadLists());
  const [submission, setSubmission] = useState<SubmissionData>(() => loadSubmission());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  const [activeView, setActiveView] = useState<SidebarView>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortBy, setSortBy] = useState<TaskSortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [undoToast, setUndoToast] = useState<DeletedTaskUndo | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveLists(lists);
  }, [lists]);

  useEffect(() => {
    saveSubmission(submission);
  }, [submission]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && activeView !== 'submission') {
        e.preventDefault();
        composerInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleAddTask = (payload: {
    title: string;
    notes: string;
    priority: Priority;
    dueDate: string;
    list: string;
  }) => {
    const nowIso = new Date().toISOString();
    const newTask: Task = {
      id: generateId(),
      title: payload.title,
      notes: payload.notes,
      completed: false,
      priority: payload.priority,
      dueDate: payload.dueDate,
      list: payload.list,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleComplete = (id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: nowIso }
          : task
      )
    );
  };

  const handleUpdateTask = (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'notes' | 'priority' | 'dueDate' | 'list'>>
  ) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, ...updates, updatedAt: nowIso } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return;
    const deletedTask = tasks[index];

    setTasks((prev) => prev.filter((t) => t.id !== id));
    setUndoToast({ task: deletedTask, index });

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (!undoToast) return;
    const { task, index } = undoToast;
    setTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, task);
      return copy;
    });
    setUndoToast(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  const handleToggleAllVisible = () => {
    if (filteredTasks.length === 0) return;
    const allCompleted = filteredTasks.every((t) => t.completed);
    const visibleIds = new Set(filteredTasks.map((t) => t.id));
    const nowIso = new Date().toISOString();

    setTasks((prev) =>
      prev.map((t) =>
        visibleIds.has(t.id)
          ? { ...t, completed: !allCompleted, updatedAt: nowIso }
          : t
      )
    );
  };

  const handleAddList = (name: string) => {
    const exists = lists.some((l) => l.toLowerCase() === name.toLowerCase());
    if (exists) return;
    setLists((prev) => [...prev, name]);
    setActiveView(`list:${name}`);
  };

  const handleDeleteList = (name: string) => {
    if (DEFAULT_LISTS.includes(name)) return;
    const fallbackList = lists.find((l) => l !== name) || 'Personal';
    setLists((prev) => prev.filter((l) => l !== name));
    setTasks((prev) =>
      prev.map((t) => (t.list === name ? { ...t, list: fallbackList } : t))
    );
    if (activeView === `list:${name}`) {
      setActiveView('all');
    }
  };

  const handleLoadSamples = () => {
    setTasks(createSampleTasks());
  };

  const viewTitle = useMemo(() => {
    if (activeView === 'all') return 'All Tasks';
    if (activeView === 'today') return 'Today';
    if (activeView === 'upcoming') return 'Upcoming';
    if (activeView === 'completed') return 'Completed';
    if (activeView === 'submission') return 'Project Submission';
    if (activeView.startsWith('list:')) return activeView.slice(5);
    return 'All Tasks';
  }, [activeView]);

  const defaultComposerList = useMemo(() => {
    if (activeView.startsWith('list:')) {
      return activeView.slice(5);
    }
    return lists[0] || 'Work';
  }, [activeView, lists]);

  const defaultComposerDueDate = activeView === 'today' ? getTodayIsoDate() : '';

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (activeView === 'today' && !isDueToday(task.dueDate)) return false;
      if (activeView === 'upcoming' && !isUpcoming(task.dueDate)) return false;
      if (activeView === 'completed' && !task.completed) return false;
      if (activeView.startsWith('list:') && task.list !== activeView.slice(5)) {
        return false;
      }

      if (activeView !== 'completed') {
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesNotes = task.notes.toLowerCase().includes(query);
        const matchesList = task.list.toLowerCase().includes(query);
        if (!matchesTitle && !matchesNotes && !matchesList) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return a.createdAt.localeCompare(b.createdAt);
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return b.createdAt.localeCompare(a.createdAt);
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === 'priority') {
        const diff = getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
        if (diff !== 0) return diff;
        return b.createdAt.localeCompare(a.createdAt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, activeView, statusFilter, priorityFilter, sortBy, searchQuery]);

  const metrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const overdue = tasks.filter((t) => isOverdue(t.dueDate, t.completed)).length;
    return { total, active, completed, overdue };
  }, [tasks]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    priorityFilter !== 'all' ||
    (activeView !== 'completed' && statusFilter !== 'all');

  const clearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        tasks={tasks}
        lists={lists}
        onAddList={handleAddList}
        onDeleteList={handleDeleteList}
        submission={submission}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Workspace
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                {viewTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeView !== 'submission' && (
              <div className="relative w-40 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <label htmlFor="task-search" className="sr-only">
                  Search tasks
                </label>
                <input
                  ref={searchInputRef}
                  id="task-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks (/)"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {activeView === 'submission' ? (
            <SubmissionPanel
              submission={submission}
              onSaveSubmission={setSubmission}
              onBackToTasks={() => setActiveView('all')}
            />
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {viewTitle}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Tasks are saved automatically in your browser&apos;s Local Storage.
                  </p>
                </div>

                {metrics.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-red-400 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear completed ({metrics.completed})</span>
                  </button>
                )}
              </div>

              <section
                aria-label="Task summary"
                className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="px-4 py-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total Tasks</div>
                  <div className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {metrics.total}
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Active</div>
                  <div className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {metrics.active}
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Completed</div>
                  <div className="mt-1 font-mono-tabular text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                    {metrics.completed}
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Overdue</div>
                  <div
                    className={`mt-1 font-mono-tabular text-xl font-semibold ${
                      metrics.overdue > 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {metrics.overdue}
                  </div>
                </div>
              </section>

              <TaskComposer
                lists={lists}
                defaultList={defaultComposerList}
                defaultDueDate={defaultComposerDueDate}
                inputRef={composerInputRef}
                onAddTask={handleAddTask}
              />

              <section className="space-y-3" aria-label="Task controls and list">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {activeView !== 'completed' ? (
                    <div
                      role="tablist"
                      aria-label="Filter by completion status"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start dark:bg-slate-800/80"
                    >
                      {(['all', 'active', 'completed'] as const).map((tab) => {
                        const isActive = statusFilter === tab;
                        const label =
                          tab === 'all' ? 'All' : tab === 'active' ? 'Active' : 'Completed';
                        return (
                          <button
                            key={tab}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setStatusFilter(tab)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                              isActive
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Showing completed tasks
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="priority-filter" className="sr-only">
                      Filter by priority
                    </label>
                    <select
                      id="priority-filter"
                      value={priorityFilter}
                      onChange={(e) =>
                        setPriorityFilter(e.target.value as 'all' | Priority)
                      }
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <option value="all">All priorities</option>
                      <option value="high">High priority</option>
                      <option value="medium">Medium priority</option>
                      <option value="low">Low priority</option>
                    </select>

                    <label htmlFor="sort-tasks" className="sr-only">
                      Sort tasks
                    </label>
                    <select
                      id="sort-tasks"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="dueDate">Due date</option>
                      <option value="priority">Priority</option>
                    </select>

                    {filteredTasks.length > 0 && (
                      <button
                        type="button"
                        onClick={handleToggleAllVisible}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>
                          {filteredTasks.every((t) => t.completed)
                            ? 'Reopen all'
                            : 'Complete all'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
                  {filteredTasks.length > 0 ? (
                    <div>
                      {filteredTasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          lists={lists}
                          onToggleComplete={handleToggleComplete}
                          onUpdateTask={handleUpdateTask}
                          onDeleteTask={handleDeleteTask}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="px-6 py-12 text-center">
                      <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        {hasActiveFilters
                          ? 'No matching tasks found'
                          : tasks.length === 0
                            ? 'Your task list is empty'
                            : `No tasks in ${viewTitle}`}
                      </p>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                        {hasActiveFilters
                          ? 'Try clearing your search query or adjusting the status and priority filters.'
                          : 'Add a task above to get started. Everything stays saved in Local Storage across refreshes.'}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        {hasActiveFilters ? (
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
                          >
                            Clear filters
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => composerInputRef.current?.focus()}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
                            >
                              Add a task
                            </button>
                            {tasks.length === 0 && (
                              <button
                                type="button"
                                onClick={handleLoadSamples}
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                              >
                                Load sample tasks
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <span className="text-sm text-slate-700 dark:text-slate-200 max-w-[220px] truncate">
            Deleted &ldquo;{undoToast.task.title}&rdquo;
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoToast(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
